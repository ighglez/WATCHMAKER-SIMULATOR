// Everything the player does to the watch itself.
#include "ws/physics.hpp"
#include "ws/session.hpp"
#include <algorithm>
#include <cmath>

namespace ws {
using std::string;

json fail(const string& c, json e) { e["ok"] = false; e["code"] = c; return e; }
json good(const string& c, json e) { e["ok"] = true; e["code"] = c; return e; }

double freeAt(const json& screw) { return screw.value("free", screw.value("stem", false) ? 1.0 : 3.0); }

json Session::screwDef(const string& id, string& owner) const {
    for (auto& [pid, p] : parts.items())
        for (auto& s : p["screws"])
            for (int i = 1; i <= s["n"].get<int>(); ++i)
                if (id == s["id"].get<string>() + "_" + std::to_string(i)) { owner = pid; return s; }
    return nullptr;
}

bool Session::screwsTight(const string& id) const {
    for (auto& s : parts[id]["screws"])
        for (int i = 1; i <= s["n"].get<int>(); ++i) {
            auto& st = S["w"]["s"][s["id"].get<string>() + "_" + std::to_string(i)];
            if (st["sheared"] || st["out"].get<double>() > 0.01 || st["torque"].get<double>() < mv["sim"]["screw_ok"][0].get<double>()) return false;
        }
    return true;
}

void Session::damage(const string& part, const string& how) {
    S["w"]["p"][part]["fault"] = how;
    S["w"]["p"][part]["known"] = true;
    S["w"]["mistakes"].push_back({{"part", part}, {"how", how}});
    log("damage", {{"part", part}, {"how", how}});
}

double Session::ratio() const {
    auto& t = mv["facts"]["train"]["v"];
    auto g = [&](const char* k) { return t[k].get<double>(); };
    return g("barrel") / g("centre_pinion") * g("centre") / g("third_pinion") * g("third") / g("fourth_pinion") * g("fourth") / g("escape_pinion");
}
double Session::maxTurns() const { // turns of the barrel that give the documented reserve
    auto& t = mv["facts"]["train"]["v"];
    return mv["facts"]["power_reserve"]["v"].get<double>() / (t["barrel"].get<double>() / t["centre_pinion"].get<double>()) + 0.3;
}

bool Session::stemHeld() const {
    if (mv["stem"] == "push") return !S["w"]["stemFree"].get<bool>();
    return S["w"]["s"]["setting_lever_screw_1"]["out"].get<double>() < 1;
}
bool Session::allSound(const json& ids) const { // fitted, tight and undamaged
    for (auto& j : ids) { const string id = j; if (!in(id) || S["w"]["p"][id]["fault"] != "" || !screwsTight(id)) return false; }
    return true;
}
bool Session::autoWinds() const { return !mv["auto"].empty() && allSound(mv["auto"]) && allSound({"barrel", "barrel_bridge", "click"}); }
bool Session::dateWorks() const { return !mv["calendar"].empty() && allSound(mv["calendar"]); }
double Session::shownHour() const { return S["w"]["timeSet"] ? std::fmod(S["minutes"].get<double>() / 60, 24) : S["w"]["shown"].get<double>(); }
bool Session::dateDanger() const { const double h = shownHour(); return h >= 21 || h < 1; }

/// "" if the part can be worked on from here, else a reason code.
string Session::reachable(const string& id) const {
    const string side = parts[id]["side"];
    if (id == "crown_gasket") return in("stem_crown") ? "stem_in_way" : "";
    if (side == "case") return "";
    if (in("movement_in_case")) return "still_cased";
    return S["w"]["up"] == side ? "" : "wrong_side";
}

json Session::turn(const json& c) {
    const string id = c.at("screw");
    const double cw = c.at("turns"); // positive = clockwise
    string owner; const json d = screwDef(id, owner);
    if (d.is_null()) return fail("unknown_screw");
    auto& s = S["w"]["s"][id];
    const bool stem = d.value("stem", false);
    if (s["sheared"]) return fail("screw_sheared");
    if (!s["in"]) return fail("screw_not_fitted");
    if (stem) { // reached from the bridge side, cased or not
        if (in("caseback")) return fail("closed");
        if (!in("movement_in_case") && S["w"]["up"] != "bridge") return fail("wrong_side", {{"need", "bridge"}});
    } else {
        if (auto r = reachable(owner); !r.empty()) return fail(r, {{"need", parts[owner]["side"]}});
        if (owner == "movement_in_case" && in("caseback")) return fail("closed");
    }
    const double need = d["driver"];
    if (need == 0) { if (c.value("tool", "") != "case_wrench") return fail("wrong_tool", {{"need", "case_wrench"}}); }
    else {
        if (c.value("tool", "") != "screwdriver") return fail("wrong_tool", {{"need", "screwdriver"}});
        if (std::fabs(c.value("driver", 0.0) - need) > 0.05) {
            s["scratched"] = true; S["w"]["scratches"] = S["w"]["scratches"].get<int>() + 1;
            log("driver_slip", {{"screw", id}});
            return fail("driver_slip", {{"need", need}});
        }
    }
    spend(0.15);
    const bool left = d["thread"] == "left";
    const double tighten = left ? -cw : cw;
    double out = s["out"], tq = s["torque"];
    if (tighten < 0) { out -= tighten; tq = 0; }
    else {
        const double run = std::min(out, tighten); out -= run;
        if (out <= 1e-9) tq += (tighten - run) * 2.0;
    }
    s["out"] = out; s["torque"] = tq;
    if (tq > mv["sim"]["screw_shear"].get<double>()) {
        s["sheared"] = true;
        S["w"]["mistakes"].push_back({{"part", owner}, {"how", "sheared"}});
        log("sheared", {{"screw", id}, {"left", left}});
        return fail("screw_just_sheared", {{"left", left}});
    }
    if (stem) {
        if (out > 2.01 && !S["w"]["leverDropped"]) {
            S["w"]["leverDropped"] = true;
            S["w"]["mistakes"].push_back({{"part", owner}, {"how", "lever_dropped"}});
            log("lever_dropped"); return fail("lever_dropped");
        }
        s["out"] = std::min(out, 3.0);
        return good(out >= 1 ? "stem_released" : "turned", {{"out", out}, {"torque", tq}});
    }
    if (const double f = freeAt(d); out >= f) { s["out"] = f; return good("screw_free", {{"out", f}, {"torque", 0}}); }
    return good(tq > mv["sim"]["screw_ok"][1].get<double>() ? "too_tight" : tq >= mv["sim"]["screw_ok"][0].get<double>() ? "tight" : "turned", {{"out", out}, {"torque", tq}});
}

json Session::removePart(const json& c) {
    const string id = c.at("part");
    if (!parts.contains(id)) return fail("unknown_part");
    const auto& d = parts[id];
    if (d.value("fixed", false)) return fail("fixed");
    if (!in(id)) return fail("not_installed");
    if (auto r = reachable(id); !r.empty()) return fail(r, {{"need", d["side"]}});
    if (id == "strap" ? false : (d["side"] == "case" && id != "caseback" && id != "crown_gasket" && in("caseback"))) return fail("closed");
    for (auto& [o, od] : parts.items())
        if (in(o) && o != id) for (auto& n : od["needs"]) if (n == id) return fail("blocked", {{"by", o}});
    for (auto& s : d["screws"]) for (int i = 1; i <= s["n"].get<int>(); ++i) {
        const string k = s["id"].get<string>() + "_" + std::to_string(i);
        auto& st = S["w"]["s"][k];
        if (st["sheared"]) { if (!has("staking")) return fail("sheared_needs_tool", {{"screw", k}}); }
        else if (st["in"] && st["out"].get<double>() < freeAt(s)) return fail("screw_holds", {{"screw", k}});
    }
    if (id == "stem_crown" && stemHeld()) return fail(mv["stem"] == "push" ? "stem_locked_push" : "stem_locked");

    const string tool = c.value("tool", ""), need = d["tool"];
    json extra = json::object();
    if (tool != need) {
        if (need == "cannon_tool" && tool == "tweezers") return fail("too_tight_for_tweezers", {{"need", need}});
        if (need == "hand_tool" && tool == "tweezers") { damage(id, "bent"); S["w"]["scratches"] = S["w"]["scratches"].get<int>() + 1; extra["warn"] = "hand_bent"; }
        else return fail("wrong_tool", {{"need", need}});
    }
    // Stored energy is the classic beginner's accident.
    const double wound = S["w"]["wound"];
    if (wound > 0.3 && std::find(mv["hazard"].begin(), mv["hazard"].end(), id) != mv["hazard"].end()) {
        S["w"]["wound"] = 0;
        damage(id == "pallet_fork" || id == "pallet_bridge" ? "escape_wheel" : "click", "power_released");
        extra["warn"] = "power_released";
    }
    auto& p = S["w"]["p"][id];
    p["in"] = false;
    for (auto& s : d["screws"]) for (int i = 1; i <= s["n"].get<int>(); ++i) S["w"]["s"][s["id"].get<string>() + "_" + std::to_string(i)]["in"] = false;
    if (d.value("flies", false) && !c.value("controlled", false) && rnd() < 0.35) { p["lost"] = true; extra["warn"] = "spring_flew"; log("spring_flew", {{"part", id}}); }
    if (id == "movement_in_case") S["w"]["up"] = "dial";
    if (id == "setting_lever") S["w"]["leverDropped"] = false;
    if (id == "caseback") S["w"]["opened"] = true;
    if (id == "rotor" || id == "first_reduction") S["w"]["aligned"] = false;
    if (id == "stem_crown") S["w"]["stemFree"] = true;
    if (d.value("hand", false) || std::find(mv["calendar"].begin(), mv["calendar"].end(), id) != mv["calendar"].end()) { S["w"]["timeSet"] = S["w"]["dateSet"] = false; S["w"]["shown"] = 0; } // hands go back on at midnight
    spend(1.5);
    log("removed", {{"part", id}});
    return good("removed", extra);
}

json Session::installPart(const json& c) {
    const string id = c.at("part");
    if (!parts.contains(id)) return fail("unknown_part");
    const auto& d = parts[id];
    auto& p = S["w"]["p"][id];
    if (in(id)) return fail("already_installed");
    if (p["lost"]) return fail("part_lost");
    if (auto r = reachable(id); !r.empty()) return fail(r, {{"need", d["side"]}});
    if (d["side"] == "case" && id != "strap" && id != "crown_gasket" && in("caseback")) return fail("closed");
    for (auto& h : d["hard"]) if (!in(h)) return fail("no_support", {{"missing", h}});
    for (auto& [o, od] : parts.items()) if (in(o)) for (auto& n : od["needs"]) if (n == id) return fail("covered", {{"by", o}});
    if (p.value("variant", "") == "wrong") return fail("does_not_fit");
    const string tool = c.value("tool", ""), need = d["tool"];
    if (tool != need) return fail("wrong_tool", {{"need", need}});
    if (id == "stem_crown" && S["w"]["leverDropped"]) return fail("lever_dropped_fit");
    if (id == "stem_crown" && mv["stem"] == "screw" && stemHeld()) return fail("stem_locked"); // the push type clicks in by itself
    if (id == "rotor" && !S["w"]["aligned"].get<bool>()) return fail("not_aligned");
    const double off = c.value("offset", 0.0); // mm from the true seat
    if (off > 1.2) return fail("misplaced", {{"offset", off}});
    p["in"] = true; p["offset"] = off;
    json miss = json::array();
    for (auto& n : d["needs"]) if (!in(n)) miss.push_back(n);
    for (auto& s : d["screws"]) for (int i = 1; i <= s["n"].get<int>(); ++i) {
        auto& st = S["w"]["s"][s["id"].get<string>() + "_" + std::to_string(i)];
        st["in"] = true; st["out"] = s.value("stem", false) ? 1.5 : freeAt(s); st["torque"] = 0;
    }
    if (id == "movement_in_case") S["w"]["up"] = "case";
    if (id == "stem_crown") S["w"]["stemFree"] = false;
    if (id == "caseback" && S["w"]["dust"].get<double>() > 0.5) log("dust_inside");
    spend(2);
    log("installed", {{"part", id}});
    json e; if (!miss.empty()) e["missing"] = miss;
    return good("installed", e);
}

json Session::clean(const json& c) {
    const string m = c.at("method"); // machine | gentle | blower
    if (m == "blower") { S["w"]["dust"] = 0; spend(1); return good("dust_cleared"); }
    if (m == "machine" && !has("cleaner")) return fail("need_equipment", {{"need", "cleaner"}});
    json done = json::array(), hurt = json::array();
    for (auto& j : c.at("parts")) {
        const string id = j; auto& p = S["w"]["p"][id]; const string want = parts[id]["clean"];
        if (p["in"] || p["lost"] || parts[id].value("virtual", false)) continue;
        if (want == "exchange") { damage(id, "prelube_washed"); hurt.push_back(id); continue; } // sealed with its own grease: exchange, never wash
        if (want == "none" || (want == "gentle" && m == "machine")) { damage(id, want == "none" ? "finish_ruined" : "shellac_loosened"); hurt.push_back(id); continue; }
        p["dirt"] = m == "machine" ? 0.0 : std::max(0.0, p["dirt"].get<double>() - (want == "gentle" ? 1.0 : 0.6));
        for (auto& l : parts[id]["lube"]) S["w"]["l"][l["id"]] = {{"oil", ""}, {"dose", 0}};
        done.push_back(id);
    }
    if (done.empty() && hurt.empty()) return fail("nothing_to_clean");
    // The bare plate goes in the basket once everything is off it.
    bool bare = true;
    for (auto& [id, d] : parts.items()) if (id != "main_plate" && d["side"] != "case" && !d.value("fixed", false) && in(id)) bare = false;
    if (bare && !in("movement_in_case")) S["w"]["p"]["main_plate"]["dirt"] = m == "machine" ? 0.0 : std::max(0.0, S["w"]["p"]["main_plate"]["dirt"].get<double>() - 0.6);
    spend(m == "machine" ? 45 : 5.0 * done.size() + 10); ledger("consumables", m == "machine" ? -4 : -2, "cleaning");
    log("cleaned", {{"n", done.size()}, {"method", m}});
    return hurt.empty() ? good("cleaned", {{"parts", done}}) : fail("clean_damage", {{"parts", hurt}});
}

json Session::inspect(const json& c) {
    const string id = c.at("part"), with = c.value("with", "loupe");
    if (with == "microscope" && !has("microscope")) return fail("need_equipment", {{"need", "microscope"}});
    auto& p = S["w"]["p"][id];
    const bool throughCrystal = id == "dial" || parts[id].value("hand", false);
    if (p["in"] && parts[id]["side"] != "case" && !throughCrystal && in("caseback")) return fail("closed");
    spend(with == "microscope" ? 3 : 1);
    const string f = p["fault"];
    // Pivot and stone wear are too small for a bench loupe, or hidden while fitted.
    static const std::vector<string> fine = {"pivot_worn", "stone_chipped", "cannon_loose", "pawl_worn"};
    const bool isFine = std::find(fine.begin(), fine.end(), f) != fine.end();
    if (f.empty() || p["known"]) p["seen"] = true;
    if (!f.empty() && p["in"] && (isFine || f == "mainspring_broken")) return good("inspect_hidden", {{"dirt", p["dirt"]}});
    if (!f.empty() && isFine && with != "microscope") return good("inspect_unsure", {{"dirt", p["dirt"]}});
    p["seen"] = true;
    if (!f.empty()) { p["known"] = true; log("fault_found", {{"part", id}, {"fault", f}}); return good("fault_found", {{"fault", f}, {"dirt", p["dirt"]}}); }
    return good("inspect_ok", {{"dirt", p["dirt"]}});
}

json Session::replace(const json& c) {
    const string id = c.at("part"), grade = c.value("grade", "genuine");
    auto& p = S["w"]["p"][id];
    if (p["in"]) return fail("still_installed");
    double price = parts[id]["price"];
    if (parts[id].value("fixed", false) || price <= 0) return fail("not_available");
    if (grade == "used") price *= 0.55;
    if (grade == "variant") price *= 0.8;
    if (S["cash"].get<double>() < price) return fail("no_cash");
    ledger("parts", -price, id);
    const bool bad = grade == "used" && rnd() < 0.2;
    p = {{"in", false}, {"dirt", grade == "used" ? 0.35 : 0.0}, {"fault", bad ? "pivot_worn" : ""}, {"known", false}, {"seen", false}, {"lost", false}, {"offset", 0}, {"grade", grade}};
    // Same family, wrong calibre: a 6498-2 balance fits but beats at 3 Hz; a 6497 fourth wheel does not fit at all.
    if (grade == "variant") p["variant"] = id == "balance" ? "fast" : "wrong";
    if (parts[id]["screws"].size()) for (auto& s : parts[id]["screws"]) for (int i = 1; i <= s["n"].get<int>(); ++i)
        S["w"]["s"][s["id"].get<string>() + "_" + std::to_string(i)] = {{"in", false}, {"out", freeAt(s)}, {"torque", 0}, {"sheared", false}, {"scratched", false}};
    for (auto& l : parts[id]["lube"]) S["w"]["l"][l["id"]] = {{"oil", ""}, {"dose", 0}};
    if (id == "balance") { S["w"]["magnet"] = 0; S["w"]["index"] = 35; S["w"]["beat"] = 1.6; }
    spend(5); log("replaced", {{"part", id}, {"grade", grade}});
    return good("replaced", {{"price", price}});
}

json Session::lube(const json& c) {
    const string pt = c.at("point"), oil = c.at("oil"); const double dose = c.at("dose");
    if (!S["w"]["l"].contains(pt)) return fail("unknown_point");
    for (auto& [id, d] : parts.items()) for (auto& l : d["lube"]) if (l["id"] == pt) {
        if (S["w"]["p"][id]["lost"]) return fail("part_lost");
        if (d["side"] == "case" && in("caseback")) return fail("closed");
        if (in(id)) { if (auto r = reachable(id); !r.empty() && id != "setting_lever") return fail(r, {{"need", d["side"]}}); }
        else if (id != "barrel" && id != "cannon_pinion" && id != "crown_ring" && id != "setting_lever" && id != "pallet_fork") return fail("fit_first");
        if (S["w"]["p"][id]["dirt"].get<double>() > 0.3) log("oil_on_dirt", {{"part", id}});
        auto& cur = S["w"]["l"][pt];
        const bool mix = cur["oil"] != "" && cur["oil"] != oil;
        cur = {{"oil", mix ? "mixed" : oil}, {"dose", (mix ? 0.0 : cur["dose"].get<double>()) + dose}};
        spend(1); log("oiled", {{"point", pt}, {"oil", oil}});
        return good("oiled", {{"dose", cur["dose"]}});
    }
    return fail("unknown_point");
}

json Session::wind(const json& c) {
    const bool crown = in("stem_crown");
    if (!crown && !(in("ratchet_wheel") && in("click"))) return fail("cannot_wind");
    if (!in("barrel") || !in("barrel_bridge")) return fail("cannot_wind");
    if (crown && (!in("ratchet_wheel") || std::any_of(mv["crown_winding"].begin(), mv["crown_winding"].end(), [&](const json& id) { return !in(id); }))) return fail("winding_dead");
    if (!in("click") || S["w"]["p"]["click"]["fault"] != "") return fail("click_dead");
    if (S["w"]["p"]["barrel"]["fault"] == "mainspring_broken") return fail("spring_slips");
    if (!screwsTight("barrel_bridge") || !screwsTight("ratchet_wheel")) return fail("winding_loose");
    double w = S["w"]["wound"].get<double>() + c.value("turns", 1.0);
    const bool full = w >= maxTurns();
    S["w"]["wound"] = std::min(w, maxTurns()); S["w"]["age"] = full ? 0.0 : S["w"]["age"].get<double>();
    spend(0.5);
    return good(full ? "fully_wound" : "wound", {{"wound", S["w"]["wound"]}, {"max", maxTurns()}});
}

json Session::letDown(const json&) {
    if (in("caseback")) return fail("closed");
    if (!in("click") || !in("ratchet_wheel")) return fail("cannot_let_down");
    S["w"]["wound"] = 0; spend(2); log("let_down"); return good("let_down");
}

json Session::pressLever() { // the lever is pushed from the open back; the crown must be pushed in
    if (mv["stem"] != "push") return fail("no_push_lever");
    if (in("caseback")) return fail("closed");
    if (!in("setting_lever")) return fail("not_installed");
    S["w"]["stemFree"] = true; spend(0.3); return good("stem_released");
}

json Session::alignRotor() {
    if (mv["auto"].empty()) return fail("not_automatic");
    if (!in("first_reduction") || !in("balance")) return fail("align_first_fit");
    if (in("rotor")) return fail("rotor_in_way");
    if (auto r = reachable("first_reduction"); !r.empty()) return fail(r, {{"need", "bridge"}});
    S["w"]["aligned"] = true; spend(0.5); log("aligned"); return good("aligned");
}

/// A spell on the wrist. The spring gains turns while the weight swings, and its slipping end stops it from overwinding.
json Session::wear(const json& c) {
    if (mv["auto"].empty()) return fail("not_automatic");
    if (!in("caseback")) return fail("open_case");
    const double h = c.value("hours", 8.0), from = S["w"]["wound"], use = maxTurns() / mv["facts"]["power_reserve"]["v"].get<double>();
    const double gain = autoWinds() ? mv["sim"]["wear_turns_per_h"].get<double>() : 0;
    for (double t = 0; t < h; t += 0.25) {
        const double w = S["w"]["wound"], burn = evaluate()["running"] ? use : 0;
        S["w"]["wound"] = std::clamp(w + (gain - burn) * 0.25, 0.0, maxTurns());
    }
    const bool alive = evaluate()["running"]; spend(h * 60);
    if (!alive) S["w"]["timeSet"] = S["w"]["dateSet"] = false;
    S["w"]["worn"] = {{"from", from / maxTurns() * 100}, {"to", S["w"]["wound"].get<double>() / maxTurns() * 100}, {"ok", autoWinds()}};
    log("worn", S["w"]["worn"]); return good(autoWinds() ? "worn_ok" : "worn_bad", S["w"]["worn"]);
}

/// Crown positions: first click for the date, second for the time.
json Session::setClock(const json& c) {
    if (mv["calendar"].empty()) return fail("no_calendar");
    if (!in("stem_crown")) return fail("cannot_wind");
    const string what = c.at("what"); auto& w = S["w"];
    if (what == "date") {
        if (!allSound({"date_wheel_a", "date_wheel_b", "date_wheel_c", "date_wheel_e", "date_setting_wheel"}) || !dateWorks()) return fail("date_dead");
        if (dateDanger()) {
            if (S["mode"] != "pro") return fail("date_danger");
            damage("date_setting_wheel", "teeth_worn"); w["dateSet"] = false; return fail("date_damage");
        }
        w["dateSet"] = true; spend(1); return good("date_set");
    }
    if (what == "safe") { w["timeSet"] = false; w["shown"] = 6; spend(1); return good("time_safe"); }
    if (!evaluate()["running"]) return fail("clock_stopped");
    w["timeSet"] = true; spend(1); return good("time_set");
}

json Session::demag(const json&) { S["w"]["magnet"] = 0; spend(2); log("demagnetised"); return good("demagnetised"); }

json Session::regulate(const json& c) {
    if (!in("balance")) return fail("not_installed");
    if (in("caseback")) return fail("closed");
    S["w"]["index"] = std::clamp(S["w"]["index"].get<double>() + c.value("index", 0.0), -240.0, 240.0);
    S["w"]["beat"] = std::clamp(S["w"]["beat"].get<double>() + c.value("stud", 0.0), -6.0, 6.0);
    spend(1); return good("regulated");
}

json Session::evaluate(const string& pos) const {
    const auto& w = S["w"]; const auto& sim = mv["sim"];
    json r = {{"running", false}, {"amplitude", 0}, {"rate", 0}, {"beatError", 0}, {"reasons", json::array()}};
    auto why = [&](const string& code, const string& part) { r["reasons"].push_back({{"code", code}, {"part", part}}); };
    // 1. Is there an unbroken path from barrel to balance?
    for (const string id : mv["path"]) {
        if (!in(id)) { why("missing", id); continue; }
        const string f = w["p"][id]["fault"];
        if (f == "mainspring_broken" || f == "power_released" || f == "shellac_loosened") why("broken", id);
    }
    for (const string id : mv["tight"]) if (in(id) && !screwsTight(id)) why("loose", id);
    if (w["wound"].get<double>() <= 0.02) why("unwound", "barrel");
    if (!r["reasons"].empty()) return r;

    // 2. Friction at each stage of the train.
    auto lubeEff = [&](const string& pt, double dry) {
        const auto& l = w["l"][pt]; const string oil = l["oil"]; const double dose = l["dose"];
        for (auto& [id, d] : parts.items()) for (auto& q : d["lube"]) if (q["id"] == pt) {
            if (q["ok"].empty()) return dose > 0.02 ? 0.88 : 1.0;                     // must stay dry
            if (oil == "" || dose < 0.05) return dry;
            if (oil == "old") return dry + 0.03;
            if (std::find(q["ok"].begin(), q["ok"].end(), oil) == q["ok"].end()) return dry + 0.02;
            if (dose < sim["dose_window"][0].get<double>()) return (1 + dry) / 2;
            if (dose > sim["dose_window"][1].get<double>()) return std::max(dry, 0.97 - 0.06 * (dose - 0.75)); // spreads and drags
            return 1.0;
        }
        return 1.0;
    };
    auto partEff = [&](const string& id) {
        const auto& p = w["p"][id]; double e = 1 - 0.10 * p["dirt"].get<double>();
        if (p["fault"] == "pivot_worn") e *= 0.70;
        if (p["fault"] == "stone_chipped") e *= 0.66;
        if (p["fault"] == "prelube_washed") e *= 0.82;
        if (p["offset"].get<double>() > 0.6) e *= 0.95;
        return e;
    };
    const double se = sim["stage_eff"];
    const double plate = 1 - 0.08 * w["p"]["main_plate"]["dirt"].get<double>();
    std::vector<double> eff = {se * partEff("barrel") * lubeEff("barrel_arbor", 0.92), se * partEff("centre_wheel") * lubeEff("centre_pivots", 0.93),
        se * partEff("third_wheel") * lubeEff("third_pivots", 0.92), se * partEff("fourth_wheel") * lubeEff("fourth_pivots", 0.92),
        partEff("escape_wheel") * lubeEff("escape_pivots", 0.90), plate};
    // Hands that touch steal torque from the train.
    const bool rub = in("hour_hand") && in("minute_hand") && (w["p"]["hour_hand"]["offset"].get<double>() > 0.6 || w["p"]["minute_hand"]["offset"].get<double>() > 0.6 || w["p"]["minute_hand"]["fault"] == "bent" || w["p"]["hour_hand"]["fault"] == "bent");
    if (rub) { eff.push_back(0.75); r["rub"] = true; }
    const double T = mainspringTorque(w["wound"], maxTurns(), sim["barrel_torque_Nmm"].get<double>() * 1e-3);
    const double escT = escapeTorque(T, ratio(), eff);
    const double escEff = sim["escapement_eff"].get<double>() * partEff("pallet_fork") * lubeEff("pallet_stones", 0.80) * lubeEff("pallet_pivots", 1);
    const double E = impulsePerBeat(escT, mv["facts"]["train"]["v"]["escape"], escEff);

    // 3. The oscillator.
    const double nominal = mv["facts"]["frequency_vph"]["v"].get<double>() / 7200 * (w.value("clone", false) ? 1.2 : 1.0); // a look-alike keeps time, at its own beat
    const bool fast = nominal < 2.9 && w["p"]["balance"].value("variant", "") == "fast";
    Oscillator o; o.inertia = sim["balance_inertia_kgm2"]; o.freqHz = fast ? 3.0 : nominal; o.Q = sim["Q"]; o.coulomb = sim["coulomb_Nm"];
    const bool vertical = pos != "DU" && pos != "DD";
    if (vertical) o.coulomb *= 2.4;                                   // pivots roll on their sides
    o.coulomb /= std::pow(lubeEff("balance_jewels", 0.80), 4);
    if (w["p"]["balance"]["fault"] == "pivot_worn") { o.coulomb *= 3; o.Q *= 0.85; }
    o.Q *= 1 - 0.15 * w["p"]["balance"]["dirt"].get<double>();
    const double mag = w["magnet"]; o.Q *= 1 - 0.25 * mag;
    const double amp = steadyAmplitudeDeg(o, E);
    r["torque"] = T; r["amplitude"] = amp;
    if (amp < 95) { why("too_weak", "balance"); r["amplitude"] = 0; return r; }

    // 4. Rate.
    static const std::vector<std::pair<string, double>> angles = {{"CD", 0}, {"CL", 90}, {"CU", 180}, {"CR", 270}};
    double rate = w["index"].get<double>() - 9.0 * (std::pow(280.0 / amp, 2) - 1);   // escapement error grows as amplitude falls
    if (vertical) for (auto& [k, a] : angles) if (k == pos) rate += poiseRate(amp, a - w["poiseAngle"].get<double>(), w["poise"]);
    if (amp > 330) { rate += (amp - 330) * 12; r["knocking"] = true; }             // the impulse pin strikes the back of the fork
    if (pos == "DD") rate += w["ddOffset"].get<double>();
    rate += mag * 420;                                                             // coils stick and shorten the spring
    rate += 25 * w["p"]["balance"]["dirt"].get<double>();
    if (fast) rate += (o.freqHz / nominal - 1) * 86400;
    r["running"] = true; r["rate"] = rate; r["beatError"] = std::fabs(w["beat"].get<double>()); r["freqHz"] = o.freqHz;
    const bool cannon = in("cannon_pinion") && w["p"]["cannon_pinion"]["fault"] != "cannon_loose";
    r["handsDriven"] = cannon && in("minute_wheel") && in("hour_wheel");
    if (!mv["auto"].empty()) { r["autoWinds"] = autoWinds(); r["dateWorks"] = dateWorks(); }
    return r;
}

json Session::timegrapher(const json& c) {
    const string pos = c.value("pos", "DU");
    const double lift = c.value("lift", 52.0);
    const json e = evaluate(pos);
    spend(1.5);
    json m = {{"pos", pos}, {"lift", lift}, {"running", e["running"]}, {"cased", in("caseback")}, {"wound", S["w"]["wound"]}};
    if (!e["running"]) { m["reasons"] = e["reasons"]; S["w"]["meas"].push_back(m); m["ok"] = true; m["code"] = "no_signal"; return m; }
    const double f = e["freqHz"], trueLift = mv["facts"]["lift_angle"]["v"];
    // The machine only hears ticks: it derives amplitude from the lift angle the operator set.
    m["amplitude"] = std::round(timegrapherAmplitude(liftTime(e["amplitude"], trueLift, f), lift, f));
    m["vph"] = std::round(f * 7200);
    m["rate"] = std::round((e["rate"].get<double>() + (rnd() - .5) * 1.2) * 10) / 10;
    m["beatError"] = std::round(e["beatError"].get<double>() * 10) / 10;
    m["liftCorrect"] = std::fabs(lift - trueLift) < 0.5;
    m["age"] = S["w"]["age"];
    S["w"]["meas"].push_back(m);
    m["ok"] = true; m["code"] = "measured"; return m;
}

json Session::advance(double h, bool charge) {
    const double perTurn = maxTurns() / mv["facts"]["power_reserve"]["v"].get<double>();
    json e = evaluate();
    double ran = 0;
    if (e["running"]) {
        while (ran < h && evaluate()["running"]) { S["w"]["wound"] = std::max(0.0, S["w"]["wound"].get<double>() - perTurn * 0.5); ran += 0.5; }
        S["w"]["age"] = S["w"]["age"].get<double>() + ran;
    }

    if (charge) spend(h * 60);
    if (ran < h) S["w"]["timeSet"] = S["w"]["dateSet"] = false;
    S["w"]["ran"] = ran;
    log("ran", {{"hours", ran}, {"of", h}});
    return good("ran", {{"hours", ran}, {"of", h}});
}

json Session::sealState() const {
    double leak = 0; json bad = json::array();
    auto add = [&](const string& code, double v) { leak += v; bad.push_back(code); };
    if (!in("caseback") || !screwsTight("caseback")) add("caseback_loose", 1.5);
    if (!in("caseback_gasket")) add("caseback_gasket_missing", 1.0);
    else if (S["w"]["p"]["caseback_gasket"]["fault"] != "") add("caseback_gasket", 0.12);
    if (!in("stem_crown")) add("stem_missing", 3);
    if (!in("crown_gasket")) add("crown_gasket_missing", 0.6);
    else if (S["w"]["p"]["crown_gasket"]["fault"] != "") add("crown_gasket", 0.08);
    return {{"leak", leak}, {"bad", bad}};
}

json Session::pressure(const json& c) {
    if (!in("caseback")) return fail("open_case");
    const string mode = c.value("mode", "dry"); const double bar = c.at("bar");
    if (!has("tester")) ledger("consumables", -12, "tester hire");
    spend(mode == "wet" ? 15 : 8);
    const json seal = sealState();
    const double leak = seal["leak"].get<double>() + 0.0008, tau = 1 / leak, rated = S["w"]["rating"];
    json r = {{"mode", mode}, {"bar", bar}, {"rated", rated}};
    if (mode == "wet") {
        const bool enters = leak > 0.02;
        if (enters) { S["w"]["water"] = true; for (const char* id : {"dial", "balance"}) damage(id, "water"); }
        r["bubbles"] = enters; r["pass"] = !enters && bar >= rated;
        S["w"]["wr"] = r; log("wet_test", r);
        return good(enters ? "water_entered" : bar < rated ? "below_rating" : "wr_pass", r);
    }
    json curve = json::array();
    for (int t = 0; t <= 60; t += 5) curve.push_back(caseDeflection(bar, 3.0, t, tau));
    const double kept = curve.back().get<double>() / std::max(1e-9, curve.front().get<double>());
    r["curve"] = curve; r["kept"] = kept; r["sealed"] = kept > 0.9; r["pass"] = kept > 0.9 && bar >= rated;
    S["w"]["wr"] = r; log("dry_test", {{"bar", bar}, {"pass", r["pass"]}});
    return good(kept <= 0.9 ? "leak" : bar < rated ? "below_rating" : "wr_pass", r);
}
} // namespace ws
