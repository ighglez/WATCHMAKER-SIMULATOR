#include "ws/physics.hpp"
#include "ws/session.hpp"
#include <cmath>
#include <cstdio>
#include <fstream>
#include <functional>
#include <map>
using namespace ws; using std::string;
static int failed = 0, checks = 0;
#define CHECK(x) do { ++checks; if (!(x)) { ++failed; std::printf("  FAIL %s:%d  %s\n", __FILE__, __LINE__, #x); } } while (0)
#define NEAR(a, b, e) do { ++checks; const double A = a, B = b; if (std::fabs(A - B) > (e)) { ++failed; std::printf("  FAIL %s:%d  %s = %g, wanted %g\n", __FILE__, __LINE__, #a, A, B); } } while (0)
static json rd(const string& f) { std::ifstream i(string(DATA_DIR) + f); return json::parse(i); }
static json MV, WA;
static json D(Session& s, const string& op, json a = json::object()) { a["op"] = op; return s.handle(a); }
static json W(Session& s) { return s.save()["w"]; }

// Plays the game the way Learn mode suggests, one hinted step at a time.
static bool follow(Session& s, const std::function<bool(const json&)>& stop, bool trace = false) {
    std::map<string, int> same; 
    for (int i = 0; i < 1500; ++i) {
        const json h = s.hint(); if (stop(h)) return true;
        const string st = h["step"]; json r; const string part = h.value("part", "");
        if (++same[h.dump() + W(s).dump()] > 2) { std::printf("  stuck at %s\n", h.dump().c_str()); return false; }
        if (st == "diagnose") r = D(s, "timegrapher", {{"lift", 44}});
        else if (st == "quote") r = D(s, "quote", {{"total", 240}});
        else if (st == "release_stem") r = D(s, "turn", {{"screw", h["screw"]}, {"turns", -1.5}, {"tool", "screwdriver"}, {"driver", 1.2}});
        else if (st == "let_down") r = D(s, "letdown");
        else if (st == "flip") r = D(s, "flip");
        else if (st == "unscrew" || st == "tighten") {
            double drv = 0; for (auto* src : {&MV, &WA}) for (auto& p : (*src)["parts"]) for (auto& q : p["screws"]) if (h["screw"].get<string>().rfind(q["id"].get<string>(), 0) == 0) drv = q["driver"];
            const double dir = (st == "tighten" ? 1 : -1) * (h["left"].get<bool>() ? -1 : 1);
            const double out = W(s)["s"][h["screw"].get<string>()]["out"];
            r = D(s, "turn", {{"screw", h["screw"]}, {"turns", dir * (st == "tighten" ? out + 0.45 : 3.0)}, {"tool", drv == 0 ? "case_wrench" : "screwdriver"}, {"driver", drv}});
        }
        else if (st == "remove") r = D(s, "remove", {{"part", part}, {"tool", h["tool"]}, {"controlled", true}});
        else if (st == "install") r = D(s, "install", {{"part", part}, {"tool", h["tool"]}, {"offset", 0.1}});
        else if (st == "inspect") { r = D(s, "inspect", {{"part", part}, {"with", "loupe"}}); if (r["code"] == "inspect_unsure") r = D(s, "inspect", {{"part", part}, {"with", "microscope"}}); }
        else if (st == "inspect_fine") r = D(s, "inspect", {{"part", part}, {"with", "microscope"}});
        else if (st == "replace" || st == "exchange") r = D(s, "replace", {{"part", part}, {"grade", "genuine"}});
        else if (st == "clean") { json a = json::array(), g = json::array(); const json w = W(s);
            for (auto* src : {&MV, &WA}) for (auto& p : (*src)["parts"]) if (!w["p"][p["id"].get<string>()]["in"]) { if (p["clean"] == "machine") a.push_back(p["id"]); if (p["clean"] == "gentle") g.push_back(p["id"]); }
            D(s, "clean", {{"method", "machine"}, {"parts", a}}); r = D(s, "clean", {{"method", "gentle"}, {"parts", g}}); D(s, "clean", {{"method", "blower"}}); }
        else if (st == "demag") r = D(s, "demag");
        else if (st == "press_lever") r = D(s, "press_lever");
        else if (st == "align") r = D(s, "align");
        else if (st == "wear") r = D(s, "wear", {{"hours", 8}});
        else if (st == "set_safe") r = D(s, "set", {{"what", "safe"}});
        else if (st == "set_date") r = D(s, "set", {{"what", "date"}});
        else if (st == "set_time") r = D(s, "set", {{"what", "now"}});
        else if (st == "oil") r = D(s, "lube", {{"point", h["point"]}, {"oil", h["oil"]}, {"dose", 0.5}});
        else if (st == "wind") r = D(s, "wind", {{"turns", 10}});
        else if (st == "beat") r = D(s, "regulate", {{"stud", -W(s)["beat"].get<double>()}});
        else if (st == "rate") r = D(s, "regulate", {{"index", -s.evaluate()["rate"].get<double>()}});
        else if (st == "pressure") r = D(s, "pressure", {{"mode", "dry"}, {"bar", WA["facts"]["water_resistance_bar"]["v"]}});
        else { std::printf("  no handler for %s\n", st.c_str()); return false; }
        if (trace) std::printf("   %s -> %s\n", h.dump().c_str(), r.value("code", "?").c_str());
        if (!r.value("ok", true)) { std::printf("  step %s refused: %s\n", h.dump().c_str(), r.dump().c_str()); return false; }
    }
    return false;
}
static auto until(const string& st) { return [st](const json& h) { return h["step"] == st; }; }
static Session rich(int seed) { Session s(MV, WA, seed); json j = s.save(); j["cash"] = 9000; j["equipment"] = {"microscope", "cleaner", "tester"}; s.load(j); return s; }

int main() {
    std::setvbuf(stdout, nullptr, _IONBF, 0);
    MV = rd("/movements/eta_6498_1.json"); WA = rd("/watches/tissot_t119.json");
    std::printf("physics\n");
    {
        Oscillator o; const double E = 1.1e-7, a = steadyAmplitudeDeg(o, E);
        NEAR(integrateAmplitudeDeg(o, E, 400, 200), a, 3.0);               // closed form agrees with the integrated motion
        NEAR(integrateAmplitudeDeg(o, E, 400, 330), a, 3.0);
        NEAR(timegrapherAmplitude(liftTime(287, 44, 2.5), 44, 2.5), 287, 1.5);
        CHECK(timegrapherAmplitude(liftTime(287, 44, 2.5), 52, 2.5) > 325); // a wrong lift angle reads high
        NEAR(poiseRate(219.6, 0, 10), 0, 0.05);                             // poise error vanishes near 220 deg
        CHECK(poiseRate(180, 0, 10) * poiseRate(290, 0, 10) < 0);
        CHECK(mainspringTorque(6, 7, 1) > mainspringTorque(3, 7, 1) && mainspringTorque(0, 7, 1) == 0);
    }
    std::printf("data integrity\n");
    {
        json src = rd("/sources.json"); std::map<string, bool> ids; for (auto& s : src["sources"]) ids[s["id"]] = true;
        std::function<void(const json&)> walk = [&](const json& j) {
            if (j.is_object() && j.contains("src") && j.contains("s")) { for (auto& x : j["src"]) CHECK(ids.count(x)); if (j["s"] == "confirmed" || j["s"] == "partial") CHECK(!j["src"].empty()); if (j["s"] == "unverified") CHECK(!j.contains("v") || j["v"].is_null() || j["v"].is_string()); }
            if (j.is_structured()) for (auto& x : j) walk(x); };
        walk(MV); walk(WA); walk(rd("/catalogue.json"));
        auto t = MV["facts"]["train"]["v"]; const double r = t["centre"].get<double>() / t["third_pinion"].get<double>() * t["third"].get<double>() / t["fourth_pinion"].get<double>() * t["fourth"].get<double>() / t["escape_pinion"].get<double>();
        NEAR(r * 2 * t["escape"].get<double>(), MV["facts"]["frequency_vph"]["v"].get<double>(), 1e-6); // the train must produce the stated beat
    }
    std::printf("healthy movement\n");
    {
        Session s(MV, WA, 3); const json e = s.evaluate(); std::printf("  amplitude %.0f, rate %.1f\n", e["amplitude"].get<double>(), e["rate"].get<double>());
        CHECK(e["running"]); CHECK(e["amplitude"] > 280 && e["amplitude"] < 312);
        CHECK(s.evaluate("CD")["amplitude"] < e["amplitude"]);
        json r = D(s, "advance", {{"hours", 24}}); CHECK(s.evaluate()["amplitude"] > 200); CHECK(s.evaluate()["amplitude"] < e["amplitude"]);
        r = D(s, "advance", {{"hours", 60}}); const double tot = 24 + r["hours"].get<double>(); std::printf("  runs %.1f h\n", tot); NEAR(tot, 46, 3);
    }
    std::printf("full service of every complaint, following the hints\n");
    for (int type = 0; type < 7; ++type) {
        Session s = rich(10 + type); D(s, "new_job", {{"type", type}});
        const bool ok = follow(s, until("deliver")); CHECK(ok); if (!ok) { std::printf("  type %d\n", type); continue; }
        const json r = D(s, "deliver"); CHECK(r["ok"]); const double sc = r["report"]["score"]; std::printf("  type %d score %.0f net %.0f\n", type, sc, r["report"]["net"].get<double>()); CHECK(sc >= 94);
        if (sc < 94) std::printf("%s\n", r["report"]["checks"].dump().c_str());
        double sum = 0; for (auto& [k, v] : r["report"]["by"].items()) sum += v.get<double>(); NEAR(sum, r["report"]["net"].get<double>(), 1e-6);
    }
    std::printf("an untouched faulty watch fails\n");
    for (int type = 0; type < 7; ++type) { Session s = rich(30 + type); D(s, "new_job", {{"type", type}}); D(s, "timegrapher"); D(s, "quote", {{"total", 200}}); const json r = D(s, "deliver"); CHECK(r["report"]["score"] < 60); }
    std::printf("consequences\n");
    {
        // left-hand thread: the usual direction tightens it until it shears
        Session s = rich(5); D(s, "new_job", {{"type", 0}});
        CHECK(follow(s, [](const json& h) { return h["step"] == "unscrew" && h["part"] == "crown_wheel"; }));
        json r = D(s, "turn", {{"screw", "crown_wheel_screw_1"}, {"turns", -1}, {"tool", "screwdriver"}, {"driver", 1.6}}); CHECK(r["code"] == "screw_just_sheared"); CHECK(r["left"]);
    }
    {   // each critical part left out stops the watch
        for (const char* id : {"escape_wheel", "third_wheel", "fourth_wheel", "centre_wheel", "pallet_fork"}) {
            Session s(MV, WA, 1); json j = s.save(); j["w"]["p"][id]["in"] = false; s.load(j); CHECK(!s.evaluate()["running"]); }
        Session s(MV, WA, 1); json j = s.save(); j["w"]["s"]["train_bridge_screw_1"]["torque"] = 0; s.load(j); CHECK(!s.evaluate()["running"]);
    }
    {   // tweezers and stem rules
        Session s(MV, WA, 1); CHECK(D(s, "remove", {{"part", "balance"}, {"tool", "tweezers"}})["code"] == "still_cased");
        CHECK(D(s, "remove", {{"part", "stem_crown"}, {"tool", "tweezers"}})["ok"] == false);
        D(s, "turn", {{"screw", "caseback_thread_1"}, {"turns", -3}, {"tool", "case_wrench"}}); CHECK(D(s, "remove", {{"part", "caseback"}, {"tool", "case_wrench"}})["ok"]);
        CHECK(D(s, "turn", {{"screw", "setting_lever_screw_1"}, {"turns", -2.5}, {"tool", "screwdriver"}, {"driver", 1.2}})["code"] == "lever_dropped");
        CHECK(D(s, "turn", {{"screw", "clamp_screw_1"}, {"turns", -1}, {"tool", "screwdriver"}, {"driver", 1.2}})["code"] == "driver_slip");
    }
    {   // lubrication matters, both ways
        Session s(MV, WA, 1); const double base = s.evaluate()["amplitude"];
        auto with = [&](const string& pt, json v) { Session q(MV, WA, 1); json j = q.save(); j["w"]["l"][pt] = v; q.load(j); return q.evaluate()["amplitude"].get<double>(); };
        CHECK(with("pallet_stones", {{"oil", ""}, {"dose", 0}}) < base - 10); CHECK(with("escape_pivots", {{"oil", "9010"}, {"dose", 1.6}}) < base - 3);
        CHECK(with("balance_jewels", {{"oil", "9504"}, {"dose", 0.5}}) < base - 5); CHECK(with("pallet_pivots", {{"oil", "9010"}, {"dose", 0.4}}) < base - 5);
    }
    {   // ETA: the barrel is exchanged, never washed; the dial fasteners need half a turn; the documented products and order
        Session s(MV, WA, 1); json j = s.save(); j["w"]["p"]["barrel"]["in"] = false; j["equipment"] = {"cleaner"}; s.load(j);
        CHECK(D(s, "clean", {{"method", "machine"}, {"parts", {"barrel"}}})["code"] == "clean_damage"); CHECK(W(s)["p"]["barrel"]["fault"] == "prelube_washed");
        for (auto& p : WA["parts"]) if (p["id"] == "dial") CHECK(freeAt(p["screws"][0]) == 0.5);
        std::map<string, string> oil; std::map<string, int> at; int k = 0; for (auto& p : MV["parts"]) { at[p["id"]] = k++; for (auto& l : p["lube"]) if (!l["ok"].empty()) oil[l["id"]] = l["ok"][0]; }
        CHECK(oil["third_pivots"] == "hp1300"); CHECK(oil["fourth_pivots"] == "9010"); CHECK(oil["cannon_friction"] == "9501"); CHECK(oil["crown_ring_seat"] == "hp1300sc"); CHECK(oil["winding_pinion_teeth"] == "9504");
        CHECK(at["setting_jumper"] < at["escape_wheel"] && at["fourth_wheel"] < at["third_wheel"] && at["ratchet_wheel"] < at["cannon_pinion"] && at["cannon_pinion"] < at["pallet_fork"] && at["balance"] < at["hour_wheel"]);
    }
    {   // magnetism runs fast; the wrong balance beats at 21,600
        Session s(MV, WA, 1); json j = s.save(); j["w"]["magnet"] = 0.7; s.load(j); CHECK(s.evaluate()["rate"] > 200);
        j["w"]["magnet"] = 0; j["w"]["p"]["balance"]["variant"] = "fast"; s.load(j); CHECK(D(s, "timegrapher", {{"lift", 44}})["vph"] == 21600);
    }
    {   // water resistance
        Session s = rich(2); CHECK(D(s, "pressure", {{"bar", 5}})["code"] == "wr_pass"); CHECK(D(s, "pressure", {{"bar", 3}})["code"] == "below_rating");
        json j = s.save(); j["w"]["p"]["caseback_gasket"]["fault"] = "hardened"; s.load(j); CHECK(D(s, "pressure", {{"bar", 5}})["code"] == "leak");
        CHECK(D(s, "pressure", {{"bar", 5}, {"mode", "wet"}})["code"] == "water_entered"); CHECK(W(s)["p"]["dial"]["fault"] == "water");
    }
    {   // authentication needs evidence
        Session s = rich(4); json fake; for (int i = 0; i < 60 && fake.is_null(); ++i) { D(s, "dealer", {{"act", "list"}, {"refresh", true}}); int k = 0; const json offs = s.save()["offers"]; for (auto& o : offs) { if (o["fake"]) { fake = k; break; } ++k; } }
        CHECK(!fake.is_null()); CHECK(D(s, "dealer", {{"act", "buy"}, {"i", fake}})["ok"]);
        CHECK(D(s, "verdict", {{"verdict", "counterfeit"}})["code"] == "too_little_evidence"); D(s, "inspect", {{"part", "caseback"}}); D(s, "inspect", {{"part", "stem_crown"}});
        CHECK(D(s, "verdict", {{"verdict", "counterfeit"}})["code"] == "evidence_insufficient"); D(s, "inspect", {{"part", "dial"}, {"with", "microscope"}});
        CHECK(D(s, "verdict", {{"verdict", "counterfeit"}})["code"] == "verdict_supported");
    }
    {   // save, load, replay
        Session a = rich(9); D(a, "new_job"); D(a, "timegrapher"); Session b(MV, WA, 77); b.load(json::parse(a.save().dump()));
        CHECK(D(a, "timegrapher").dump() == D(b, "timegrapher").dump()); CHECK(a.save() == b.save());
        CHECK(D(b, "load", {{"state", {{"version", 9}}}})["ok"] == false);
    }
    std::printf("Seiko 4R37A\n");
    const json MV1 = MV, WA1 = WA; MV = rd("/movements/seiko_4r37a.json"); WA = rd("/watches/seiko_ssa065.json");
    {
        json src = rd("/sources.json"); std::map<string, bool> ids; for (auto& s : src["sources"]) ids[s["id"]] = true;
        std::function<void(const json&)> walk = [&](const json& j) { if (j.is_object() && j.contains("src") && j.contains("s")) { for (auto& x : j["src"]) CHECK(ids.count(x)); if (j["s"] == "confirmed" || j["s"] == "partial") CHECK(!j["src"].empty()); } if (j.is_structured()) for (auto& x : j) walk(x); };
        walk(MV); walk(WA);
        auto t = MV["facts"]["train"]["v"]; auto g = [&](const char* k) { return t[k].get<double>(); };
        NEAR(g("centre") / g("third_pinion") * g("third") / g("fourth_pinion") * g("fourth") / g("escape_pinion") * 2 * g("escape"), 21600, 1e-6);
        NEAR(g("centre") / g("third_pinion") * g("third") / g("fourth_pinion"), 60, 1e-9); // centre seconds: one turn a minute
        std::map<string, int> at; int k = 0; for (auto* s : {&MV, &WA}) for (auto& p : (*s)["parts"]) at[p["id"]] = k++;
        for (auto* s : {&MV, &WA}) for (auto& p : (*s)["parts"]) for (auto& n : p["needs"]) CHECK(at.count(n) && at[n] < at[p["id"]]);
        int screws = 0; for (auto& p : MV["parts"]) for (auto& q : p["screws"]) screws += q["n"].get<int>(); CHECK(screws == 19); // the guide lists 20; one belongs to the lower plate, kept on its bridge
    }
    {
        Session s(MV, WA, 3); const json e = s.evaluate(); std::printf("  amplitude %.0f, vertical %.0f, rate %.1f\n", e["amplitude"].get<double>(), s.evaluate("CD")["amplitude"].get<double>(), e["rate"].get<double>());
        CHECK(e["running"]); CHECK(e["amplitude"] > 275 && e["amplitude"] < 312); CHECK(e["autoWinds"]); CHECK(e["dateWorks"]);
        const double a = D(s, "advance", {{"hours", 24}})["hours"], b = D(s, "advance", {{"hours", 60}})["hours"]; std::printf("  runs %.1f h\n", a + b); NEAR(a + b, 41, 3);
        CHECK(!s.evaluate()["running"]); CHECK(D(s, "wear", {{"hours", 12}})["code"] == "worn_ok"); CHECK(s.evaluate()["running"]); CHECK(W(s)["wound"] > 4); // the weight alone brings it back
        D(s, "wear", {{"hours", 200}}); CHECK(W(s)["wound"] <= s.view()["maxTurns"]);
        json j = s.save(); j["w"]["p"]["pawl_lever"]["fault"] = "pawl_worn"; s.load(j); D(s, "wear", {{"hours", 60}}); CHECK(!s.evaluate()["running"]); CHECK(D(s, "wind", {{"turns", 9}})["ok"]); CHECK(s.evaluate()["running"]); // crown still winds
    }
    for (int type = 0; type < 9; ++type) {
        Session s = rich(10 + type); D(s, "new_job", {{"type", type}}); const bool ok = follow(s, until("deliver")); CHECK(ok); if (!ok) { std::printf("  type %d\n", type); continue; }
        const json r = D(s, "deliver"); CHECK(r["ok"]); const double sc = r["report"]["score"]; std::printf("  type %d score %.0f net %.0f\n", type, sc, r["report"]["net"].get<double>()); CHECK(sc >= 94);
        if (sc < 100) std::printf("%s\n", r["report"]["checks"].dump().c_str());
    }
    for (int type = 0; type < 9; ++type) { Session s = rich(30 + type); D(s, "new_job", {{"type", type}}); D(s, "timegrapher"); D(s, "quote", {{"total", 200}}); const json r = D(s, "deliver"); CHECK(r["report"]["score"] < 65); }
    {   // the stem is released by a push, not a screw
        Session s(MV, WA, 1); CHECK(D(s, "press_lever")["code"] == "closed"); D(s, "turn", {{"screw", "caseback_thread_1"}, {"turns", -3}, {"tool", "case_wrench"}}); D(s, "remove", {{"part", "caseback"}, {"tool", "case_wrench"}});
        CHECK(D(s, "remove", {{"part", "stem_crown"}, {"tool", "tweezers"}})["code"] == "stem_locked_push"); CHECK(D(s, "press_lever")["ok"]); CHECK(D(s, "remove", {{"part", "stem_crown"}, {"tool", "tweezers"}})["ok"]);
    }
    {   // weight alignment, p. 14
        Session s = rich(6); D(s, "new_job", {{"type", 0}}); CHECK(follow(s, until("align"))); CHECK(D(s, "install", {{"part", "rotor"}, {"tool", "tweezers"}})["code"] == "not_aligned"); CHECK(D(s, "align")["ok"]); CHECK(D(s, "install", {{"part", "rotor"}, {"tool", "tweezers"}})["ok"]);
    }
    {   // never change the date between 9 p.m. and 1 a.m.
        Session s(MV, WA, 1); json j = s.save(); j["w"]["timeSet"] = false; j["w"]["shown"] = 22; s.load(j); CHECK(D(s, "set", {{"what", "date"}})["code"] == "date_danger"); D(s, "set", {{"what", "safe"}}); CHECK(D(s, "set", {{"what", "date"}})["ok"]);
        j["mode"] = "pro"; s.load(j); CHECK(D(s, "set", {{"what", "date"}})["code"] == "date_damage"); CHECK(W(s)["p"]["date_setting_wheel"]["fault"] == "teeth_worn");
    }
    {   // both watches in one workshop
        Session s(json::array({MV1, MV}), json::array({WA1, WA}), 8); CHECK(s.save()["watch"] == "tissot_t119"); D(s, "new_job"); CHECK(s.save()["watch"] == "tissot_t119"); Session b(json::array({MV1, MV}), json::array({WA1, WA}), 9);
        json j = s.save(); j["job"] = nullptr; j["history"] = json::array({{{"id", 1}}}); s.load(j); D(s, "new_job"); CHECK(s.save()["watch"] == "seiko_ssa065"); CHECK(s.save()["job"]["complaint"] == "not_self_winding"); CHECK(D(s, "timegrapher", {{"lift", 53}})["vph"] == 21600);
        b.load(s.save()); CHECK(b.save() == s.save()); CHECK(b.view()["order"] == s.view()["order"]); CHECK(D(b, "load", {{"state", {{"version", 3}, {"watch", "nope"}}}})["ok"] == false); CHECK(b.view()["watch"] == "seiko_ssa065");
        json old = Session(MV1, WA1, 4).save(); old["version"] = 2; old.erase("watch"); for (const char* k : {"stemFree", "aligned", "timeSet", "dateSet", "shown", "worn"}) old["w"].erase(k); b.load(old); CHECK(b.save()["watch"] == "tissot_t119"); CHECK(b.evaluate()["running"]); // an older save still opens
        bool seenS = false, seenT = false; for (int i = 0; i < 6; ++i) { const json l = D(b, "dealer", {{"act", "list"}, {"refresh", true}}); for (auto& o : l["offers"]) (o["watch"] == "seiko_ssa065" ? seenS : seenT) = true; } CHECK(seenS && seenT);
    }
    std::printf("%d checks, %d failed\n", checks, failed); return failed ? 1 : 0;
}
