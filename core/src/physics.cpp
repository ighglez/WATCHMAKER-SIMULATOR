#include "ws/physics.hpp"
#include <algorithm>
#include <cmath>

namespace ws {
namespace { constexpr double PI = 3.14159265358979323846; double rad(double d) { return d * PI / 180; } double deg(double r) { return r * 180 / PI; } }

double mainspringTorque(double turns, double maxTurns, double fullTorque) {
    if (turns <= 0 || maxTurns <= 0) return 0;
    const double f = std::min(1.0, turns / maxTurns);
    const double plateau = 0.68 + 0.32 * f;             // gentle fall while unwinding
    const double tail = std::min(1.0, turns / 0.45);    // collapse at the very end
    return fullTorque * plateau * tail;
}

double escapeTorque(double barrelTorque, double ratio, const std::vector<double>& eff) {
    double t = barrelTorque / ratio;
    for (double e : eff) t *= e;
    return t;
}

double impulsePerBeat(double escTorque, int teeth, double eff) { return escTorque * (PI / teeth) * eff; }

double steadyAmplitudeDeg(const Oscillator& o, double E) {
    // Loss per half oscillation: (pi/Q) * 1/2 I w^2 A^2 (viscous) + 2 A Tc (dry). Solve for A.
    if (E <= 0) return 0;
    const double w = 2 * PI * o.freqHz;
    const double a = PI / o.Q * 0.5 * o.inertia * w * w, b = 2 * o.coulomb;
    return deg((-b + std::sqrt(b * b + 4 * a * E)) / (2 * a));
}

double integrateAmplitudeDeg(const Oscillator& o, double E, int n, double startDeg) {
    const double w = 2 * PI * o.freqHz, c = w / o.Q, dt = 1.0 / o.freqHz / 4000;
    auto acc = [&](double th, double v) { return -w * w * th - c * v - (o.coulomb / o.inertia) * (v > 0 ? 1 : v < 0 ? -1 : 0); };
    double th = rad(startDeg), v = 0, peak = th;
    for (int i = 0; i < n * 4000; ++i) {
        const double th0 = th;
        const double k1v = acc(th, v), k1x = v;
        const double k2v = acc(th + dt / 2 * k1x, v + dt / 2 * k1v), k2x = v + dt / 2 * k1v;
        const double k3v = acc(th + dt / 2 * k2x, v + dt / 2 * k2v), k3x = v + dt / 2 * k2v;
        const double k4v = acc(th + dt * k3x, v + dt * k3v), k4x = v + dt * k3v;
        const double v0 = v;
        th += dt / 6 * (k1x + 2 * k2x + 2 * k3x + k4x);
        v += dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v);
        if (th0 * th <= 0 && th0 != 0) // impulse at the dead point adds energy E
            v = std::copysign(std::sqrt(v * v + 2 * E / o.inertia), v);
        if (v0 * v <= 0) peak = std::fabs(th);
    }
    return deg(peak);
}

double besselJ1(double x) {
    double term = x / 2, sum = term;
    for (int k = 1; k < 30; ++k) { term *= -(x * x / 4) / (k * (k + 1.0)); sum += term; }
    return sum;
}

double poiseRate(double amp, double angle, double strength) {
    const double A = rad(std::max(amp, 60.0));
    return strength * std::cos(rad(angle)) * 2 * besselJ1(A) / A;
}

double liftTime(double amp, double lift, double f) {
    if (amp <= lift / 2) return 0;
    return std::asin(lift / 2 / amp) / (PI * f);
}

double timegrapherAmplitude(double t, double lift, double f) {
    return t <= 0 ? 0 : lift / 2 / std::sin(PI * f * t);
}

double caseDeflection(double bar, double um, double t, double tau) { return bar * um * std::exp(-t / tau); }

} // namespace ws
