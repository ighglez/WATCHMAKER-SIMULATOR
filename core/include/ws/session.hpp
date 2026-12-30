// One play session: the watch on the bench, the workshop and the books.
// Engine-agnostic. Commands and results are JSON, so any front end can drive it.
#pragma once
#include "../../third_party/json.hpp"
#include <string>
#include <vector>

namespace ws {
using json = nlohmann::json;

class Session {
public:
    /// One movement and one watch, or two equally long arrays: every model the workshop can receive.
    Session(const json& movement, const json& watch, unsigned seed = 1);

    json handle(const json& cmd);          ///< {"op":"remove","part":"balance",...} -> {"ok","code",...}
    json view() const;                     ///< Full state plus derived values, for the UI.
    json save() const { return S; }
    void load(json s);

    // Used by the UI and by tests.
    json evaluate(const std::string& pos = "DU") const; ///< True physical condition of the movement now.
    json hint() const;                                  ///< Next step for Learn mode.

private:
    json models;     // [{mv, watch}]
    json mv, watch;  // the model on the bench
    json parts;      // id -> definition, movement and case merged
    std::vector<std::string> order;
    json S;          // everything mutable

    // bench.cpp
    json turn(const json&), removePart(const json&), installPart(const json&), clean(const json&), inspect(const json&), replace(const json&), lube(const json&);
    json wind(const json&), letDown(const json&), demag(const json&), regulate(const json&);
    json timegrapher(const json&), pressure(const json&), advance(double hours, bool charge = true);
    // business.cpp
    json newJob(const json&), quote(const json&), deliver(const json&), buyEquipment(const json&), dealer(const json&), verdict(const json&);
    void setupWatch(const json& faults, bool authentic);
    void ledger(const std::string& cat, double amount, const std::string& note);

    double rnd();
    bool in(const std::string& id) const { auto& p = S["w"]["p"]; return p.contains(id) && p[id]["in"].get<bool>(); }
    bool screwsTight(const std::string& id) const;
    json screwDef(const std::string& id, std::string& owner) const;
    void log(const std::string& code, const json& params = json::object());
    void damage(const std::string& part, const std::string& how);
    bool has(const std::string& eq) const;
    json sealState() const;
    double maxTurns() const, ratio() const;
    void spend(double minutes);
    std::string reachable(const std::string& id) const;
    void use(const std::string& watchId);
    bool stemHeld() const, allSound(const json& ids) const, autoWinds() const, dateWorks() const;
    double shownHour() const; bool dateDanger() const;
    json pressLever(), alignRotor(), wear(const json&), setClock(const json&);
};

double freeAt(const json& screw); // turns out at which a screw or fastener lets go
json fail(const std::string& code, json extra = json::object());
json good(const std::string& code, json extra = json::object());
} // namespace ws
