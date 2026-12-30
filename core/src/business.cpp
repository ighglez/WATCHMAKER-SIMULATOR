// Customers, dealers, equipment and money. All prices are game balance except the market anchor in the watch data.
#include "ws/session.hpp"
#include <algorithm>
#include <array>
#include <cmath>

namespace ws {
using std::string;

void Session::setupWatch(const json& faults, bool authentic) {
    json p = json::object(), s = json::object(), l = json::object();
    const bool fresh = faults.empty();
    for (auto& [id, d] : parts.items()) {
        p[id] = {{"in", true}, {"dirt", fresh ? 0.0 : 0.45 + 0.4 * rnd()}, {"fault", ""}, {"known", false}, {"seen", false}, {"lost", false}, {"offset", 0}, {"grade", "original"}};
        for (auto& sc : d["screws"]) for (int i = 1; i <= sc["n"].get<int>(); ++i)
            s[sc["id"].get<string>() + "_" + std::to_string(i)] = {{"in", true}, {"out", 0}, {"torque", 0.9}, {"sheared", false}, {"scratched", false}};
        for (auto& q : d["lube"]) {
            const bool dry = q["ok"].empty();
            l[q["id"].get<string>()] = {{"oil", dry ? "" : fresh ? q["ok"][0].get<string>() : "old"}, {"dose", dry ? 0.0 : 0.5}};
        }
    }
    S["w"] = {{"p", p}, {"s", s}, {"l", l}, {"up", "case"}, {"wound", fresh ? maxTurns() : maxTurns() * 0.5}, {"age", 0}, {"index", fresh ? 0.0 : std::round((rnd() - .5) * 60)}, {"beat", fresh ? 0.1 : std::round((0.6 + rnd() * 2) * 10) / 10},
              {"poise", 6 + rnd() * 14}, {"poiseAngle", std::floor(rnd() * 360)}, {"ddOffset", (rnd() - .5) * 5}, {"magnet", 0}, {"scratches", 0}, {"leverDropped", false}, {"dust", fresh ? 0.0 : 1.0}, {"mistakes", json::array()},
              {"meas", json::array()}, {"wr", nullptr}, {"water", false}, {"opened", false}, {"evidence", json::array()}, {"origin", authentic ? "authentic" : "counterfeit"}, {"rating", watch["facts"]["water_resistance_bar"]["v"]}, {"initialFaults", faults}, {"ran", nullptr},
              {"stemFree", false}, {"aligned", true}, {"timeSet", fresh}, {"dateSet", fresh}, {"shown", std::floor(rnd() * 24)}, {"worn", nullptr}};
    for (auto& f : faults) {
        const string k = f; auto set = [&](const char* id, const char* fault) { S["w"]["p"][id]["fault"] = fault; };
        if (k == "mainspring") { set("barrel", "mainspring_broken"); S["w"]["wound"] = 0; }
        if (k == "magnet") S["w"]["magnet"] = 0.7;
        if (k == "third_pivot") set("third_wheel", "pivot_worn");
        if (k == "pallet") set("pallet_fork", "stone_chipped");
        if (k == "balance_pivot") set("balance", "pivot_worn");
        if (k == "gaskets") { set("caseback_gasket", "hardened"); set("crown_gasket", "hardened"); }
        if (k == "cannon") set("cannon_pinion", "cannon_loose");
        if (k == "pawl") set("pawl_lever", "pawl_worn");
        if (k == "date") set("date_driving_wheel", "teeth_worn");
        if (k == "crown_swap") S["w"]["origin"] = "replaced_parts";
    }
}

json Session::newJob(const json& c) {
    if (!S["job"].is_null()) return fail("job_open");
    struct T { const char* id; std::vector<string> f; };
    static const std::vector<T> types = {{"stops_overnight", {"old_oil", "gaskets"}}, {"dead", {"mainspring", "old_oil", "gaskets"}}, {"runs_fast", {"magnet", "old_oil", "gaskets"}},
        {"weak", {"third_pivot", "old_oil"}}, {"erratic", {"pallet", "old_oil", "gaskets"}}, {"hands_slip", {"cannon", "old_oil"}}, {"position", {"balance_pivot", "old_oil", "gaskets"}},
        {"not_self_winding", {"pawl", "old_oil"}}, {"date_stuck", {"date", "old_oil", "gaskets"}}}; // the last two need an automatic with a date
    const int n = S["history"].size();
    use(c.contains("watch") ? c["watch"].get<string>() : models[n < int(models.size()) ? size_t(n) : size_t(rnd() * models.size())]["watch"]["id"].get<string>());
    const size_t kinds = mv["auto"].empty() ? 7 : types.size();
    const size_t k = c.contains("type") ? c["type"].get<size_t>() % kinds : n == 0 ? 0 : n == 1 && kinds > 7 ? 7 : size_t(rnd() * kinds);
    static const std::vector<std::array<const char*, 2>> people = {{"Marta Ferrer", "careful"}, {"Jonas Weil", "hurried"}, {"Inés Robledo", "collector"}, {"Pavel Novak", "thrifty"}, {"Clara Bianchi", "wealthy"}, {"Teo Lindqvist", "beginner"}};
    const auto& who = people[size_t(rnd() * people.size())]; const string tr = who[1];
    const double budget = tr == "wealthy" ? 520 : tr == "collector" ? 430 : tr == "thrifty" ? 260 : 340;
    setupWatch(types[k].f, true);
    S["job"] = {{"id", n + 1}, {"kind", "repair"}, {"complaint", types[k].id}, {"customer", who[0]}, {"trait", tr}, {"budget", std::round(budget + (rnd() - .5) * 40)}, {"start", S["minutes"]}, {"approved", false}, {"offered", 0}};
    log("job_taken", {{"who", who[0]}});
    return good("job_taken");
}

json Session::quote(const json& c) {
    auto& j = S["job"]; if (j.is_null() || j["kind"] != "repair") return fail("no_job");
    if (j["approved"]) return fail("already_approved");
    const double total = c.at("total"), limit = j["budget"].get<double>() * (1 + S["rep"].get<double>() / 400);
    if (total <= 0) return fail("bad_quote");
    j["offered"] = j["offered"].get<int>() + 1;
    if (S["w"]["meas"].empty()) return fail("quote_without_diagnosis");
    if (total <= limit) { j["approved"] = true; j["price"] = total; log("quote_ok", {{"total", total}}); return good("quote_ok"); }
    if (j["offered"].get<int>() >= 3) { S["rep"] = std::max(0.0, S["rep"].get<double>() - 2); S["history"].push_back({{"id", j["id"]}, {"customer", j["customer"]}, {"lost", true}, {"score", 0}, {"net", 0}}); S["job"] = nullptr; return fail("customer_left"); }
    return fail("quote_high", {{"counter", std::floor(limit * 0.95 / 5) * 5}});
}

json Session::deliver(const json& c) {
    auto& j = S["job"]; if (j.is_null()) return fail("no_job");
    const bool own = j["kind"] == "own";
    if (!own && !j["approved"]) return fail("not_approved");
    if (!in("caseback") || !in("strap")) return fail("not_assembled");
    // Judge the watch itself, not the steps taken: wind it fully, then look again after 24 h.
    const json keep = S["w"]; json chk = json::array(); double got = 0, max = 0;
    auto add = [&](const string& k, bool okv, double pts, const json& val = nullptr) { chk.push_back({{"k", k}, {"ok", okv}, {"pts", pts}, {"val", val}}); max += pts; if (okv) got += pts; };
    S["w"]["wound"] = maxTurns();
    double sum = 0, lo = 1e9, hi = -1e9, amp = 0; bool run = true;
    for (const char* pos : {"DU", "DD", "CD", "CU", "CL"}) { const json e = evaluate(pos); if (!e["running"]) { run = false; break; } const double r = e["rate"]; sum += r / 5; lo = std::min(lo, r); hi = std::max(hi, r); if (string(pos) == "DU") amp = e["amplitude"]; }
    const json flat = evaluate(); const bool hands = run && flat["handsDriven"] && in("hour_hand") && in("minute_hand") && in("seconds_hand") && in("dial");
    S["w"]["wound"] = maxTurns() * (1 - 24.0 / mv["facts"]["power_reserve"]["v"].get<double>());
    const json late = evaluate(); S["w"] = keep;
    const json seal = sealState();
    add("runs", run, 20); add("hands", hands, 8);
    if (const auto& lim = mv["limits"]; lim["kind"] == "positions") { // the manufacturer's own test: dial up, 6 up (crown left), 9 up (crown down), then dial up a day later
        S["w"]["wound"] = maxTurns(); const double du = flat["rate"], a = evaluate("CL")["rate"], b = evaluate("CD")["rate"]; S["w"] = keep;
        const double worst = std::fabs(a) > std::fabs(b) ? a : b, iso = late["rate"].get<double>() - du;
        auto one = [&](double x) { return run ? json(std::round(x * 10) / 10) : json(); };
        add("rate_du", run && std::fabs(du) <= lim["dial_up"].get<double>(), 10, one(du));
        add("rate_vert", run && std::fabs(worst) <= lim["vertical"].get<double>(), 6, one(worst));
        add("iso", run && late["running"] && std::fabs(iso) <= lim["isochronism"].get<double>(), 4, one(iso));
    } else {
        add("rate", run && std::fabs(sum) <= 15, 14, run ? json(std::round(sum * 10) / 10) : json());
        add("spread", run && hi - lo <= 30, 6, run ? json(std::round(hi - lo)) : json());
    }
    if (!mv["auto"].empty()) add("autowind", autoWinds(), 8);
    if (!mv["calendar"].empty()) { add("date_works", dateWorks() && in("h24_hand"), 5); add("set", S["w"]["timeSet"] && S["w"]["dateSet"], 3); }
    add("amp0", run && amp >= 270 && amp <= 320, 10, std::round(amp));
    add("amp24", late["running"] && late["amplitude"].get<double>() > 200, 10, std::round(late["amplitude"].get<double>()));
    add("beat", run && flat["beatError"].get<double>() <= 0.5, 6, flat["beatError"]);
    add("sealed", seal["leak"].get<double>() < 0.02, 10);
    add("wr_tested", !S["w"]["wr"].is_null() && S["w"]["wr"].value("pass", false), 6);
    bool oiled = true; // right product, enough of it, and nothing on the points that must stay dry
    for (auto& [id, d] : parts.items()) for (auto& q : d["lube"]) {
        const auto& l = S["w"]["l"][q["id"].get<string>()]; const double dose = l["dose"];
        oiled &= q["ok"].empty() ? dose < 0.02 : dose >= mv["sim"]["dose_window"][0].get<double>() && std::find(q["ok"].begin(), q["ok"].end(), l["oil"]) != q["ok"].end();
    }
    add("oiled", oiled, 8);
    add("clean", S["w"]["dust"].get<double>() < 0.5, 3);
    add("no_scratches", S["w"]["scratches"] == 0, 3);
    add("no_damage", S["w"]["mistakes"].empty(), 4);
    const double score = std::round(100 * got / max);
    json rep = {{"checks", chk}, {"score", score}, {"watch", S["watch"]}};
    if (own) {
        const double market = watch["facts"]["market_price_usd"]["v"]; const string o = S["w"]["origin"];
        const double pay = std::round(market * (0.45 + 0.6 * score / 100) * (o == "authentic" ? 1 : o == "replaced_parts" ? 0.85 : 0.2));
        ledger("sales", pay, "watch"); ledger("fees", -std::round(pay * 0.08), "marketplace"); ledger("shipping", -9, "courier"); rep["paid"] = pay;
        if (o == "counterfeit" && j.value("verdict", "") != "counterfeit") { S["rep"] = std::max(0.0, S["rep"].get<double>() - 12); rep["sold_fake"] = true; }
    } else {
        const double price = j["price"], pay = score >= 80 ? price : score >= 55 ? std::round(price * 0.7) : 0;
        if (pay > 0) ledger("repairs", pay, j["customer"]);
        if (pay > 0 && score < 85) { const double w = std::round(price * 0.25); ledger("warranty", -w, "comeback"); rep["comeback"] = w; }
        S["rep"] = std::clamp(S["rep"].get<double>() + (score - 65) / 6, 0.0, 100.0); rep["paid"] = pay;
    }
    double net = 0; json by = json::object();
    for (auto& e : S["ledger"]) if (e["job"] == j["id"]) { net += e["amount"].get<double>(); by[e["cat"].get<string>()] = by.value(e["cat"].get<string>(), 0.0) + e["amount"].get<double>(); }
    rep["net"] = net; rep["by"] = by; rep["hours"] = (S["minutes"].get<double>() - j["start"].get<double>()) / 60;
    rep["faults"] = S["w"]["initialFaults"]; rep["mistakes"] = S["w"]["mistakes"];
    S["xp"] = S["xp"].get<double>() + score;
    S["history"].push_back({{"id", j["id"]}, {"customer", j.value("customer", "")}, {"kind", j["kind"]}, {"score", score}, {"net", net}});
    S["job"] = nullptr; log("delivered", {{"score", score}});
    (void)c; return good("delivered", {{"report", rep}});
}

json Session::buyEquipment(const json& c) {
    static const std::vector<std::pair<string, double>> shop = {{"microscope", 420}, {"cleaner", 680}, {"tester", 540}, {"staking", 290}};
    const string id = c.at("id");
    for (auto& [k, price] : shop) if (k == id) {
        if (has(id)) return fail("already_owned");
        if (S["cash"].get<double>() < price) return fail("no_cash");
        const json job = S["job"]; S["job"] = nullptr; ledger("equipment", -price, id); S["job"] = job; // capital cost, not charged to a job
        S["equipment"].push_back(id); return good("bought", {{"id", id}});
    }
    return fail("unknown_item");
}

json Session::dealer(const json& c) {
    const string act = c.value("act", "list");
    if (act == "list") {
        if (!S["offers"].empty() && !c.value("refresh", false)) return good("offers", {{"offers", S["offers"]}});
        static const std::vector<const char*> who = {"pawn", "flea", "collector"};
        S["offers"] = json::array(); if (c.value("refresh", false)) spend(90);
        for (auto* w : who) {
            const double r = rnd(); const string wh = w; const json& md = models[size_t(rnd() * models.size())];
            const double market = md["watch"]["facts"]["market_price_usd"]["v"];
            const bool fake = r < (wh == "flea" ? 0.45 : wh == "pawn" ? 0.2 : 0.0);
            json f = json::array({"old_oil", "gaskets"}); static const std::vector<const char*> pool = {"mainspring", "magnet", "third_pivot", "pallet", "balance_pivot", "cannon", "pawl", "date"};
            if (rnd() < 0.7) f.push_back(pool[size_t(rnd() * (md["mv"]["auto"].empty() ? 6 : 8))]);
            if (!fake && rnd() < 0.3) f.push_back("crown_swap");
            const double ask = std::round(market * (wh == "collector" ? 0.72 : wh == "pawn" ? 0.52 : 0.36) * (0.85 + 0.3 * rnd()));
            S["offers"].push_back({{"who", wh}, {"watch", md["watch"]["id"]}, {"ask", ask}, {"floor", std::round(ask * (0.78 + 0.15 * rnd()))}, {"f", f}, {"fake", fake}, {"tries", 0}});
        }
        return good("offers", {{"offers", S["offers"]}});
    }
    const size_t i = c.at("i"); if (i >= S["offers"].size()) return fail("no_offer");
    auto& o = S["offers"][i];
    if (act == "bid") {
        const double b = c.at("bid"); o["tries"] = o["tries"].get<int>() + 1;
        if (b >= o["floor"].get<double>()) { o["ask"] = std::min(b, o["ask"].get<double>()); return good("bid_ok", {{"ask", o["ask"]}}); }
        if (o["tries"].get<int>() >= 3) { S["offers"].erase(i); return fail("dealer_left"); }
        return fail("bid_low");
    }
    if (!S["job"].is_null()) return fail("job_open");
    if (S["cash"].get<double>() < o["ask"].get<double>()) return fail("no_cash");
    const json off = o; S["offers"].erase(i); use(off["watch"]); setupWatch(off["f"], !off["fake"].get<bool>());
    if (off["fake"]) S["w"]["clone"] = true;
    S["job"] = {{"id", S["history"].size() + 1}, {"kind", "own"}, {"start", S["minutes"]}, {"who", off["who"]}, {"approved", true}};
    ledger("purchases", -off["ask"].get<double>(), off["who"]); log("bought_watch");
    return good("bought_watch");
}

json Session::verdict(const json& c) {
    if (S["job"].is_null()) return fail("no_job");
    const string v = c.at("verdict"); int against = 0, n = 0, crown = 0;
    for (auto& e : S["w"]["evidence"]) { ++n; if (!e["ok"]) { if (e["k"] == "crown_signed") ++crown; else ++against; } }
    if (n < 2) return fail("too_little_evidence", {{"n", n}});
    if (v == "counterfeit" && against < 2) return fail("evidence_insufficient", {{"n", against}});
    S["job"]["verdict"] = v;
    const string o = S["w"]["origin"];
    const bool supported = v == "uncertain" || (v == "authentic" && !against && !crown) || (v == "replaced_parts" && !against && crown) || (v == "counterfeit" && against >= 2);
    return good(supported ? "verdict_supported" : "verdict_unsupported", {{"n", n}, {"against", against + crown}});
}
} // namespace ws
