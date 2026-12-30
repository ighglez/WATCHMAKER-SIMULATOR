// Horological physics. Pure functions, SI units unless the name says otherwise.
// Parameter VALUES are educational approximations (see data/movements/*.json "sim").
// The relations between them are standard mechanics.
#pragma once
#include <vector>

namespace ws {

struct Oscillator {
    double inertia = 1.25e-9; // kg m^2
    double freqHz = 2.5;
    double Q = 205;           // viscous quality factor
    double coulomb = 2.6e-9;  // N m, dry pivot friction
};

/// Mainspring torque at the barrel for a given number of turns of wind.
double mainspringTorque(double turns, double maxTurns, double fullTorque);

/// Escape-wheel torque through a train: barrel torque / ratio * product of stage efficiencies.
double escapeTorque(double barrelTorque, double ratio, const std::vector<double>& stageEfficiency);

/// Impulse energy passed to the balance per beat.
double impulsePerBeat(double escTorque, int escapeTeeth, double escapementEfficiency);

/// Steady-state amplitude (degrees) where impulse balances viscous and dry friction. 0 if it cannot run.
double steadyAmplitudeDeg(const Oscillator& o, double impulsePerBeatJ);

/// Direct RK4 integration of the balance, used to validate steadyAmplitudeDeg.
double integrateAmplitudeDeg(const Oscillator& o, double impulsePerBeatJ, int oscillations, double startDeg);

/// First-order Bessel function J1, needed for the poise error.
double besselJ1(double x);

/// Rate error (s/day) of an out-of-poise balance in a vertical position. Crosses zero near 220 deg.
double poiseRate(double amplitudeDeg, double heavySpotAngleDeg, double strength);

/// Time between the unlock and drop sounds, for the true lift angle and amplitude.
double liftTime(double amplitudeDeg, double liftDeg, double freqHz);

/// What a timegrapher shows, given the lift angle the operator typed in.
double timegrapherAmplitude(double liftTimeS, double setLiftDeg, double freqHz);

/// Case deflection (micrometres) at time t for a case that leaks with time constant tau.
double caseDeflection(double bar, double umPerBar, double t, double tau);

} // namespace ws
