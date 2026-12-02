/// <reference lib="webworker" />
import { locateDefects } from '../lib/nematic/defects';
import { displaySize, initialize } from '../lib/nematic/model';
import { measure } from '../lib/nematic/observables';
import { maximumBatch, type Reply, type Request, type Snapshot } from '../lib/nematic/protocol';
import { NematicSolver } from '../lib/nematic/solver';

const worker = self as DedicatedWorkerGlobalScope;
let solver: NematicSolver | undefined;
let run = 0;

worker.onmessage = ({ data }: MessageEvent<Request>) => {
  if (data.type === 'reset') {
    solver = new NematicSolver(displaySize, initialize(displaySize, data.settings));
    run = data.run;
  } else {
    if (!solver || data.run !== run || !Number.isInteger(data.count) || data.count < 1 || data.count > maximumBatch) {
      worker.postMessage({ run: data.run, error: 'Invalid nematic advance request' } satisfies Reply);
      return;
    }
    solver.step(data.count);
  }

  const { time, size, stepCount: step, spacing, timestep, field } = solver;
  const { energyDensity, localOrder, globalOrder } = measure(field, size, spacing);
  const { defects, unresolved } = locateDefects(field, size);
  const positive = defects.filter(({ charge }) => charge > 0).length;
  const snapshot: Snapshot = {
    run, time, size, step, timestep, energyDensity, localOrder, globalOrder,
    defects, unresolved, positive, negative: defects.length - positive,
    real: Float32Array.from(field.real),
    imag: Float32Array.from(field.imag),
  };
  worker.postMessage(snapshot, [snapshot.real.buffer, snapshot.imag.buffer]);
};
