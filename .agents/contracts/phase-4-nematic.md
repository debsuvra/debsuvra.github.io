# Phase 4 contract — Nematic defects and coarsening

2026-12-01 · Approved by the owner

## Deliverable

Build one interactive scientific article at `/science/experiments/nematic-defects/`. The main demonstration follows a positive and negative half-strength disclination as they approach and annihilate. A seeded disordered start shows how local alignment and defects evolve over time. Both examples use the same two-dimensional passive model. All article sources and initial conditions come from public theory or are generated for the demonstration.

## Model and scope

Represent the planar nematic by a complex field `ψ = S exp(2iθ)`. The doubled angle identifies directors separated by 180°. The magnitude `S` measures local order and may fall near a defect core. For this experiment, use one elastic constant, periodic boundaries, and nondimensional time and space. In these units,

```text
∂ψ/∂t = ∇²ψ + (1 − |ψ|²)ψ
F[ψ] = ∫ [½ |∇ψ|² + ¼ (1 − |ψ|²)²] dA
```

This is gradient relaxation of the planar Landau–de Gennes energy in its complex-field form. It describes orientational elasticity and relaxation. Fluid flow, active stress, thermal forcing and material-specific calibration are outside this phase. The disordered example is a deterministic relaxation from a random initial condition. The article can show coarsening within this model without estimating a universal scaling exponent. [Planar reduction by Alama, Bronsard and Galvão-Sousa](https://arxiv.org/abs/1405.3024), [passive relaxation and comparison with active nematics](https://link.aps.org/pdf/10.1103/PhysRevLett.127.197801#page=2).

## Interaction and reproducibility

- Use the neutral defect pair as the default. Start with a separation of 6 dimensionless length units in a box of side 48. Offer a separation control over 4–8 units. Center the two cores on the horizontal axis. Use the phase difference between the two polar angles and give each core a tanh amplitude profile. Blend the phase and amplitude to a constant unit field between radii 12 and 18 about the box center with a cubic smoothstep. This makes the outer field periodic without a seam. Verify that the initializer contains exactly the intended two defects.
- Offer a disordered preset with an integer seed from 1 through 2³²−1. Use xorshift32 to assign uniformly distributed complex phases to a periodic 24 × 24 anchor grid with initial anchor magnitude 0.3. Bilinearly interpolate the complex field onto the solver grid. Preserve the seed, preset, parameters and solver revision on reset. Provide play, pause, reset and single-step. The speed control changes steps per wall-clock second and leaves the solver timestep fixed.
- Draw headless director segments and signed defect markers with distinct symbols. Show dimensionless time, discrete free-energy density, signed defect counts, mean local amplitude and the magnitude of the spatially averaged complex field. Those last two measures distinguish local ordering from alignment across the box. Provide labelled traces and a readable summary of the current values.
- Keep the model, solver, defect detection, runtime state and renderer independent. Run bounded batches in a dedicated Web Worker and render snapshots with Canvas 2D. Start paused and suspend computation when hidden or offscreen. Provide a static explanatory figure and text if JavaScript or Workers are unavailable. Retain explicit step controls under reduced motion.

## Numerical contract

Use a square cell-centred grid with a five-point periodic Laplacian and explicit Euler. The browser grid is 96 × 96, so the spacing is 0.5 in the box of side 48. The boundary updates wrap in both directions. Set the timestep to `0.1 h²`, where `h` is the grid spacing. For verification grids with `h ≤ 1`, this satisfies `dt(4/h² + 2) ≤ 1`, a sufficient bound for the update to preserve the unit disk for initial values with modulus at most one. Use the discrete energy from forward edge differences, counting each periodic edge once. These choices define the benchmarked scheme.

| Check | Acceptance |
| --- | --- |
| Uniform states | The constant zero field and constant unit-amplitude fields remain fixed to within 1e-12 per component. At the same timestep, a global phase rotation commutes with a solver step to within 1e-12 per component. |
| Spatial error | Compare the discrete Laplacian to the continuum eigenvalue for a periodic Fourier mode with integer wavenumbers (4, 3). On 64, 128 and 256 grids in the same box, halving the spacing must reduce the error by a factor between 3.8 and 4.2. |
| Time error | Compare a periodic helical solution of initial amplitude 0.4 to the analytic solution of the scalar amplitude equation using the *discrete* Laplacian eigenvalue. Wavenumbers (4, 3), 96 × 96 grid, final time 1 and timesteps 0.02, 0.01, 0.005. Error ratios must be between 1.8 and 2.2. |
| Defect detection | Independently constructed oriented loops recover charges +½ and −½ and zero for uniform orientation. Compute principal phase differences of the doubled-angle field along counterclockwise edges and divide their sum by 4π. Test periodic seam cases. Report unresolved loops when a corner has modulus below 1e-6 or an edge is within 1e-6 radians of a principal-branch ambiguity. |
| Preset behaviour | For the default pair, verify one positive and one negative core initially, and no detected or unresolved cores at dimensionless time 256. Report the observed annihilation time and verify annihilation on a 192 × 192 grid in the same box. Compare the observed times without treating them as calibrated physical predictions. Treat agreement as a model demonstration. A mismatch triggers investigation of the initializer, discretization or detector before any change to this contract. |
| Dissipation and reproducibility | For the default pair and seeds 1, 17 and 2026 followed to time 32, check finite values, modulus at most 1 + 1e-12, and energy-density increases no greater than 1e-10 times the larger of one and the previous energy density per step. Independently check seeded initialization and same-environment replay. |

Browser acceptance covers keyboard controls, safe parameter input, steps at the fixed timestep, reset and replay, offscreen suspension, narrow viewports, reduced motion and static fallback. Record worker throughput under a stated test setup and distinguish simulated time from display refresh. Report numerical verification and model limitations in the article and Phase 4 log.

## Approval gate

The owner approved this passive nematic experiment and its contract before implementation. Active nematic flow would require a coupled velocity solver and a separate verification plan.
