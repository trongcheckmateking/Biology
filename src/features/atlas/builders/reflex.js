import { specimen } from "../specimens.js";
import { cordSlice, soma, sensory, motor, inhibition, spike } from "./cord.js";
import { limb } from "./limb.js";

// Both circuits use the same orientation and colours. Each tract has
// its own clock so an interrupted pathway leaves upstream activity intact.
function circuit(s) {
  const stretch = s.id === "stretch";
  const { tube, oval, track, scenario } = s;
  const origin = limb(s, stretch);
  cordSlice(s, [-1.514, 0.043, -0.285], 0.715, [3, 3, 3]);
  const ganglion = [-0.076, 0.734, 0.252];
  const entry = [-0.873, 0.628, 0.279];
  const output = [-0.964, -0.369, 0.32];
  const antagonist = [-1.2, -0.387, 0.32];
  const stopIn = [0.589, 1.121, 0.195],
    stopOut = [0.023, -0.566, 0.257];
  const blocked = (name) => scenario.block === name;
  // Same cut points for animation, time slider and screen readers.
  const sensoryStop = 1.58,
    motorStop = 4.62;
  track((t) => {
    const interrupted =
      (blocked("input") && t * 6 >= sensoryStop) ||
      (blocked("output") && t * 6 >= motorStop);
    scenario.phaseLabel = interrupted
      ? t * 6 >= 5
        ? "Cơ không co"
        : "Xung bị chặn"
      : undefined;
  });
  function stop(layer, point, name) {
    const ring = oval(layer, point, 0.118, 0xb34748);
    const bar = oval(
      layer,
      [point[0], point[1], point[2] + 0.112],
      [0.081, 0.022, 0.021],
      0xfff8e9,
    );
    ring.name = name + "-block";
    track(() => {
      ring.visible = bar.visible = blocked(name);
    });
  }
  stop(1, stopIn, "input");
  stop(6, stopOut, "output");
  function route(i, points, color, from, to, name, after = 1) {
    tube(i, points, 0.037, color);
    const mark = s.flow(
      i,
      points,
      color === inhibition ? 0xe3b0ff : spike,
      0.086,
      1,
      from / 6,
      to / 6,
    );
    mark.name = name;
    track(() => {
      if ((after > 0 && blocked("input")) || (after > 1 && blocked("output")))
        mark.visible = false;
    });
  }
  // Sensory soma sits off the through path of a pseudounipolar neuron.
  oval(2, [-0.056, 0.781, 0.084], [0.293, 0.182, 0.147], 0xd9915b).rotation.z =
    0.32;
  const body = [-0.133, 0.905, 0.235];
  oval(2, body, 0.088, sensory);
  oval(2, [-0.133, 0.913, 0.31], 0.039, 0x664170);
  tube(2, [ganglion, [-0.083, 0.846, 0.257], body], 0.022, sensory);
  route(
    1,
    [origin, [0.91, 1.11, 0.232], stopIn],
    sensory,
    1,
    sensoryStop,
    "input",
    0,
  );
  route(
    1,
    [stopIn, [0.284, 0.964, 0.213], ganglion],
    sensory,
    sensoryStop,
    2,
    "proximal",
  );
  route(2, [ganglion, [-0.48, 0.727, 0.242], entry], sensory, 2, 3, "dorsal");
  const relay = [-1.074, 0.226, 0.325];
  if (stretch) {
    route(
      4,
      [entry, [-1.016, 0.26, 0.292], [-1.015, -0.126, 0.329], output],
      sensory,
      3,
      4,
      "direct",
    );
  } else {
    route(
      4,
      [entry, [-0.947, 0.426, 0.307], relay],
      sensory,
      3,
      3.43,
      "to-relay",
    );
    soma(s, 4, relay, 0.091, 0xe4a246);
    route(
      4,
      [relay, [-1.004, -0.102, 0.351], output],
      0xe4a246,
      3.43,
      4,
      "excitatory",
    );
  }
  soma(s, 4, output, 0.094, motor);
  // The inhibitory connection ends on the antagonist motor pool in the
  // spinal cord. No inhibitory axon crosses the neuromuscular junction.
  const brake = [-1.318, 0.171, 0.318];
  route(
    5,
    [entry, [-1.188, 0.51, 0.293], brake],
    sensory,
    3,
    3.45,
    "collateral",
  );
  soma(s, 5, brake, 0.073, inhibition);
  route(
    5,
    [brake, [-1.296, -0.071, 0.32], [-1.215, -0.268, 0.335]],
    inhibition,
    3.45,
    4.04,
    "inhibit",
  );
  tube(
    5,
    [
      [-1.304, -0.284, 0.366],
      [-1.142, -0.254, 0.366],
    ],
    0.026,
    inhibition,
  );
  soma(s, 5, antagonist, 0.076, 0x9f728c);
  const contact = stretch ? [0.735, 0.55, 0.216] : [1.457, -0.46, 0.295];
  route(
    6,
    [output, [-0.761, -0.71, 0.279], [-0.433, -0.791, 0.251], stopOut],
    motor,
    4,
    motorStop,
    "ventral",
  );
  route(
    6,
    [
      stopOut,
      ...(stretch
        ? [
            [0.343, -0.14, 0.256],
            [0.52, 0.37, 0.25],
          ]
        : [
            [0.471, -0.377, 0.29],
            [0.89, -0.49, 0.32],
          ]),
      contact,
    ],
    motor,
    motorStop,
    5,
    "muscle-input",
    2,
  );
  for (let k = -1; k < 2; k++) {
    const tip = [contact[0] + 0.087, contact[1] + 0.086 * k, contact[2]];
    tube(6, [contact, tip], 0.019, motor);
    oval(6, tip, 0.036, 0xffbd55);
  }
  return [
    [0, 0.45, 0.13],
    [0, 0.31, 0.45],
    [0, 0.16, 0.26],
    [-0.25, 0, -0.71],
    [-0.07, 0, 0.24],
    [-0.37, 0, 0.62],
    [0, -0.38, 0.32],
    [0.14, 0, 0.62],
    [0.13, 0, -0.43],
  ];
}
specimen("reflex", circuit);
specimen("stretch", circuit);
