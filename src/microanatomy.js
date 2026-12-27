import { sliceStack, contour, radial } from "./organs.js";
import { wallShell } from "./walls.js";
import { specimen } from "./specimens.js";
import * as T from "three";
// Blocks with shared interfaces: the base of a stratum follows the ridges
// of the next one. Cut surfaces are closed along the full depth of the block.
function stratify(s, heights, wave, width = 2.12, depth = 1.86) {
  const { plate, sample } = s;
  sample.rotation.set(0.33, -0.39, 0.025);
  const edge = (i) =>
    Array.from({ length: 81 }, (_, j) => {
      const x = width * (j / 40 - 1);
      return [x, heights[i] + wave(i, x)];
    });
  heights
    .slice(1)
    .forEach((_, i) =>
      plate(
        i,
        edge(i).concat(edge(i + 1).reverse()),
        -depth / 2,
        depth,
        undefined,
        undefined,
        0.012,
      ),
    );
  return s.groups.map((_, i) => [0, (heights.length - 2 - i * 2) * 0.174, 0]);
}
specimen(
  "skin",
  "Da · tuyến mồ hôi",
  5.2,
  [
    [
      "Lớp sừng",
      0xe7b17e,
      "Các tế bào sừng đã mất nhân cùng lipid gian bào tạo hàng rào hạn chế mất nước. Ống tuyến mở ra ở bề mặt.",
    ],
    [
      "Biểu bì sống",
      0xb86e50,
      "Tế bào đáy sinh sản và đẩy tế bào biệt hóa dần ra ngoài. Biểu bì không có mạch máu.",
    ],
    [
      "Lớp bì",
      0xd98769,
      "Mạng collagen, sợi đàn hồi, mạch và thần kinh nâng đỡ biểu bì. Mao mạch gần bề mặt giúp điều hòa nhiệt.",
    ],
    [
      "Mô dưới da",
      0xf0bc65,
      "Các tiểu thùy mỡ góp phần cách nhiệt và giảm chấn. Đây là mô nằm dưới da, không thuộc bản thân da.",
    ],
    [
      "Tuyến mồ hôi eccrine",
      0x79b8b2,
      "Phần cuộn tiết dịch, đoạn ống tái hấp thu một phần muối. Nước tới bề mặt và bay hơi giúp tản nhiệt.",
    ],
  ],
  "Tiết mồ hôi",
  ["Tiết dịch", "Theo ống tuyến", "Bay hơi"],
  "Tách tuyến mồ hôi và theo đường cuộn lên bề mặt. Ghép lại để thấy ống tuyến xuyên qua những lớp nào.",
  (s) => {
    const { cells, tube, oval, flow, random, track, tau } = s;
    const spread = stratify(s, [1.39, 1.24, 0.91, -0.62, -1.3], (i, x) =>
      i === 2 ? 0.109 * Math.sin(12 * x) : 0.034 * Math.sin(x * 5),
    );
    const fat = [];
    for (let n = 0; n < 3; n++)
      for (let j = 0; j < 15; j++)
        fat.push([
          -1.956 + 0.28 * j,
          -0.795 - 0.196 * n,
          0.961,
          0.14 + random() * 0.05,
          0.149,
          0.111,
        ]);
    cells(3, fat, 0xf4bd50);
    for (let j = 0; j < 2; j++) {
      const path = [];
      for (let k = 0; k < 33; k++)
        path.push([
          k * 0.13 - 2,
          -0.287 - j * 0.142 + 0.04 * Math.sin(k * 0.83),
          0.969,
        ]);
      tube(2, path, 0.048, j ? 0x62567c : 0xac3531);
    }
    for (let j = 0; j < 6; j++) {
      const x = -1.83 + j * 0.68;
      tube(
        2,
        [
          [x, -0.295, 0.95],
          [x + 0.21, 0.18, 0.96],
          [x, 0.67, 0.96],
          [x + 0.17, 0.72, 0.96],
          [x + 0.26, 0.17, 0.96],
          [x + 0.33, -0.42, 0.96],
        ],
        0.023,
        0xa1394a,
      );
    }
    const path = [];
    for (let j = 0; j < 80; j++)
      path.push([
        0.5 + 0.274 * Math.cos(j * 0.49),
        -0.72 + j * 0.008,
        0.987 + 0.148 * Math.sin(j * 0.49),
      ]);
    for (let j = 0; j < 27; j++)
      path.push([
        0.53 + 0.057 * Math.cos(j * 0.96),
        -0.098 + j * 0.059,
        1.017 + 0.022 * Math.cos(j * 0.96),
      ]);
    tube(4, path, 0.06);
    flow(
      4,
      path.map(([x, y, z]) => [x, y, z + 0.06]),
      0x96ffea,
      0.077,
      1,
      0,
      0.67,
    );
    const drop = oval(4, [0.52, 1.51, 1.017], 0.095, 0x96ffea);
    track((t) => {
      const f = Math.max(0, 3 * t - 2);
      drop.position.y = 1.49 + f * 0.42;
      drop.scale.setScalar(0.133 * Math.sin(Math.PI * f));
    });
    spread[4] = [0.44, 0, 0.24];
    return spread;
  },
);
specimen(
  "heart",
  "Tim · thành tâm thất",
  19.1,
  [
    [
      "Ngoại tâm mạc",
      0xe5a368,
      "Lá tạng của màng ngoài tim thanh mạc phủ bề mặt tim. Mô mỡ dưới lớp này bao quanh các nhánh mạch vành.",
    ],
    [
      "Cơ tim",
      0xab3e38,
      "Các bó tế bào phân nhánh liên kết qua đĩa xen. Co rút và dày thành góp phần làm giảm thể tích buồng thất khi tống máu.",
    ],
    [
      "Nội tâm mạc",
      0xe9b89d,
      "Lớp nội mô và mô liên kết lót mặt trong buồng tim, liên tục với nội mạc mạch máu.",
    ],
    [
      "Mạng Purkinje dưới nội tâm mạc",
      0xf5cf6b,
      "Sợi dẫn truyền chuyên biệt hoạt hóa nhanh cơ thất từ phía trong. Dấu vàng là hoạt hóa điện, không phải dòng máu.",
    ],
  ],
  "Hoạt hóa thất",
  ["Dẫn truyền", "Co cơ", "Thư giãn"],
  "So thời điểm dấu vàng lan với lúc cơ dày lên. Mở atlas Tim để xem quan hệ giữa thành và các buồng.",
  (s) => {
    const { tube, track, flow, pulse, cells, random, sample } = s;
    const spread = stratify(
      s,
      [1.23, 0.84, -0.86, -1.07],
      (i, x) => 0.055 * x * x - 0.19 + 0.036 * Math.cos(x * 4),
    );
    const fat = [];
    for (let j = 0; j < 120; j++) {
      const x = random() * 4.16 - 2.08;
      fat.push([
        x,
        1.051 + 0.055 * x * x,
        0.85 * random() - 0.17,
        random() * 0.094 + 0.065,
      ]);
    }
    cells(0, fat, 0xf2c370);
    tube(
      0,
      [
        [-2, 1.25, 0.43],
        [-0.78, 1.12, 0.36],
        [0.16, 1.11, 0.57],
        [1.03, 1.16, 0.28],
        [2, 1.37, 0.48],
      ],
      0.098,
      0xb63932,
    );
    for (let j = 0; j < 10; j++) {
      const y = -0.74 + 0.132 * j;
      tube(
        1,
        [
          [-2.1, y - 0.23, 0.94],
          [-0.9, y - 0.18, 0.94],
          [0.27, y + 0.039, 0.94],
          [2.01, y + 0.21, 0.94],
        ],
        0.047,
        j % 3 === 0 ? 0x9e3b32 : 0xb3433a,
      );
    }
    for (let j = -2; j <= 2; j++) {
      const path = [
        [0, -1.029, 0.97],
        [j * 0.47, -0.893, 0.981],
        [j * 0.912, -0.82, 0.984],
        [j * 0.93, -0.55, 0.984],
      ];
      tube(3, path, 0.024);
      flow(3, path, 0xffe272, 0.071, 1, 0, 0.32);
    }
    track((t) => {
      const co = pulse(T.MathUtils.clamp((t - 0.21) / 0.79, 0, 1));
      sample.scale.set(1 - 0.188 * co, 1 + 0.226 * co, 1 - 0.072 * co);
    });
    spread[3] = [0, -0.76, 0.26];
    return spread;
  },
);
specimen(
  "brain",
  "Não · hồi và rãnh vỏ não",
  12.2,
  [
    [
      "Màng mềm và mạch",
      0xca846e,
      "Màng mềm bám theo các hồi và rãnh, mang các nhánh mạch nhỏ đi vào mô não. Hai lớp màng ngoài được lược bỏ.",
    ],
    [
      "Chất xám vỏ não",
      0xcb7468,
      "Nhiều thân neuron và synapse. Neuron tháp nhận tín hiệu qua cây dendrite và tích hợp chúng trước khi phát xung.",
    ],
    [
      "Chất trắng dưới vỏ",
      0xf1cca0,
      "Chứa nhiều sợi trục có myelin đi từ vỏ đến vùng khác hoặc trở lại vỏ.",
    ],
    [
      "Neuron tháp phóng đại",
      0xf8ce6a,
      "Nếu tổng hợp tín hiệu đạt ngưỡng ở đoạn đầu sợi trục, điện thế hoạt động có thể lan dọc sợi trục.",
    ],
  ],
  "Dẫn truyền",
  ["Nhận ở sợi nhánh", "Tích hợp", "Phát xung"],
  "So neuron vàng với ranh giới chất xám và chất trắng. Dấu sáng chỉ hướng tín hiệu, không biểu thị một phân tử chạy suốt neuron.",
  (s) => {
    const { oval, tube, flow } = s;
    const fold = (x) => 0.42 * Math.cos(x * 3.55) - 0.16 * Math.cos(x * 7.1);
    const spread = stratify(s, [1.1, 0.99, 0.04, -1.15], (i, x) =>
      i === 3 ? 0 : fold(x) * (i === 2 ? 0.61 : 1),
    );
    const artery = [];
    for (let j = 0; j < 41; j++)
      artery.push([
        j * 0.1 - 2,
        1.12 + fold(j * 0.1 - 2),
        0.4 * Math.sin(j * 0.33),
      ]);
    tube(0, artery, 0.041, 0xbc3939);
    oval(3, [0, 0.53, 0.984], [0.137, 0.178, 0.091]);
    for (let j = -2; j <= 2; j++) {
      const branch = [
        [j * 0.243, 1.037 + fold(j * 0.243) * 0.55, 1],
        [j * 0.099, 0.84, 1.003],
        [0, 0.55, 1.062],
      ];
      tube(3, branch, 0.023);
      flow(3, branch, 0xfff689, 0.053, 1, 0, 0.435);
    }
    const axon = [
      [0, 0.55, 1.062],
      [-0.143, 0.21, 1],
      [-0.058, -0.21, 1],
      [0.22, -1.11, 1],
    ];
    tube(3, axon, 0.036);
    flow(3, axon, 0xffed66, 0.091, 1, 0.522, 1);
    spread[3] = [0.4, 0, 0.38];
    return spread;
  },
);
specimen(
  "bone",
  "Xương đặc · osteon",
  6.3,
  [
    [
      "Lá xương đồng tâm",
      0xe8cda2,
      "Các lá chất nền khoáng hóa xếp quanh ống trung tâm. Hướng collagen thay đổi giữa các lá, giúp chống xoắn.",
    ],
    [
      "Ổ xương và vi quản",
      0x9d6a4e,
      "Cốt bào nằm trong các ổ của chất nền. Các nhánh bào tương qua vi quản giúp trao đổi tín hiệu và dưỡng chất.",
    ],
    [
      "Ống trung tâm",
      0xd9aa76,
      "Ống Havers chạy dọc trục osteon, chứa mô liên kết, mạch và thần kinh.",
    ],
    [
      "Mạch máu",
      0xc44437,
      "Máu đi dọc hệ mạch. Chất hòa tan trao đổi qua thành mạch và dịch mô để đến cốt bào.",
    ],
  ],
  "Nuôi cốt bào",
  ["Dòng máu", "Trao đổi", "Qua vi quản"],
  "Bóc lá xương để nhìn mạng vi quản. Dấu xanh chỉ chất hòa tan khuếch tán, hồng cầu không đi qua vi quản.",
  (s) => {
    const { tube, tau, flow, sample, cells, mesh } = s;
    sample.rotation.set(0.41, -0.42, 0);
    for (let i = 0; i < 6; i++) {
      mesh(
        0,
        wallShell(
          -1.33,
          1.32 - 0.12 * i,
          0.492 + i * 0.205,
          0.682 + i * 0.205,
          0.49,
          () => 0,
          2,
          84,
        ),
        null,
        i % 2 ? 0xf4d6a7 : 0xd1a36e,
      );
    }
    const sites = [];
    for (let j = 0; j < 15; j++) {
      const a = 0.61 + j * 0.36;
      for (let i = 0; i < 5; i++)
        sites.push([
          1.285 - i * 0.12,
          (0.63 + i * 0.205) * Math.sin(a),
          (0.63 + i * 0.205) * Math.cos(a),
          0.035,
          0.054,
          0.068,
        ]);
      const path = Array.from({ length: 7 }, (_, i) => [
        1.382 - i * 0.118,
        (0.39 + i * 0.205) * Math.sin(a),
        (0.39 + i * 0.205) * Math.cos(a),
      ]);
      tube(1, path, 0.011);
      if (j % 3 === 0) flow(1, path, 0x79fbd1, 0.055, 1, 0.42, 1);
    }
    cells(1, sites);
    mesh(
      2,
      wallShell(-1.33, 1.52, 0.335, 0.48, 0.43, () => 0, 3, 72),
    );
    for (let i of [-1, 1])
      tube(
        3,
        [
          [-1.67, i * 0.134, 0],
          [0, i * 0.134, 0],
          [1.91, i * 0.134, 0],
        ],
        0.107,
        i === 1 ? 0xce4632 : 0x75527d,
      );
    flow(
      3,
      [
        [-1.64, 0.155, 0.117],
        [0, 0.155, 0.117],
        [1.87, 0.155, 0.117],
      ],
      0xff935d,
      0.067,
      2,
    );
  },
);
specimen(
  "muscle",
  "Cơ vân · từ bó đến tơ cơ",
  10.2,
  [
    [
      "Màng ngoài cơ",
      0xe9be9a,
      "Epimysium là lớp mô liên kết dày bao toàn cơ và liên tục với các cấu trúc truyền lực tới gân.",
    ],
    [
      "Bó cơ và màng quanh bó",
      0xb64438,
      "Perimysium bao từng bó. Mạch và thần kinh phân nhánh trong các vách liên kết này.",
    ],
    [
      "Sợi cơ",
      0xdb795b,
      "Mỗi sợi là một tế bào nhiều nhân, được endomysium bao quanh. Một sợi chứa nhiều tơ cơ song song.",
    ],
    [
      "Tơ cơ có vân",
      0x9e3934,
      "Tơ cơ gồm nhiều sarcomere nối tiếp nhau. Vân lặp lại do sự sắp xếp actin và myosin.",
    ],
  ],
  "Co cơ",
  ["Rút ngắn", "Thư giãn"],
  "Quan sát khoảng cách giữa các vân khi bó cơ rút ngắn và dày lên. Bài Hệ cơ minh họa sự trượt của các sợi trong sarcomere.",
  (s) => {
    const { sample, tau, mesh, track, pulse, tube, cells } = s;
    sample.rotation.set(0.03, -0.57, 0.35, "ZXY");
    mesh(
      0,
      wallShell(-2.31, -0.56, 1.15, 1.245, 0.42, () => 0, 2),
    );
    const bundle = (i, y, z, r, end, c) => {
      const x = -2.31;
      const m = mesh(
        i,
        new T.CylinderGeometry(r, r, end - x, 28),
        [(end + x) * 0.5, y, z],
        c,
      );
      m.rotation.z = Math.PI / 2;
    };
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6,
        y = 0.739 * Math.sin(a),
        z = 0.739 * Math.cos(a);
      bundle(1, y, z, 0.368, -0.09 + 0.28 * Math.sin(j));
    }
    mesh(
      1,
      wallShell(-2.31, 0.64, 0.39, 0.46, 0.64, () => 0, 3),
      null,
      0xedb18a,
    );
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6;
      bundle(
        2,
        0.246 * Math.sin(a),
        0.246 * Math.cos(a),
        0.117,
        1.16 + 0.13 * Math.cos(j),
      );
    }
    bundle(2, 0, 0, 0.12, 1.56);
    const bands = [];
    for (let j = -1; j <= 1; j++) {
      const y = j * 0.084;
      tube(
        3,
        [
          [1.5, y, 0],
          [1.86, y, 0],
          [2.58, y, 0],
        ],
        0.041,
      );
      for (let n = 0; n < 10; n++)
        bands.push([1.59 + n * 0.105, y, 0, 0.023, 0.047, 0.049]);
    }
    cells(3, bands, 0xf0b27f);
    track((t) => {
      const length = 1 - 0.23 * pulse(t);
      sample.scale.set(length, 1 / Math.sqrt(length), 1 / Math.sqrt(length));
    });
    return [
      [-0.27, 0.85, 0],
      [0, 0.27, 0],
      [0.14, -0.39, 0],
      [0.26, -0.94, 0],
    ];
  },
);
specimen(
  "diaphragm",
  "Cơ hoành · vùng vòm",
  22.3,
  [
    [
      "Màng phổi thành",
      0xe8bcb2,
      "Phần hoành của màng phổi thành phủ mặt trên. Áp lực khoang màng phổi thay đổi khi thể tích ngực thay đổi.",
    ],
    [
      "Phần cơ",
      0xab3e36,
      "Sợi cơ từ bờ sườn, ức và cột sống hội tụ về gân trung tâm. Khi co, vòm hạ thấp, làm tăng thể tích ngực.",
    ],
    [
      "Gân trung tâm",
      0xe3c5a0,
      "Mô liên kết gân truyền lực từ các bó cơ. Bản thân gân di chuyển thụ động chứ không co như cơ.",
    ],
    [
      "Phúc mạc thành",
      0xe3a26f,
      "Lớp thanh mạc lót phần lớn mặt bụng của cơ hoành. Hình lược bỏ các vùng không có phúc mạc và các lỗ đi qua.",
    ],
  ],
  "Hô hấp",
  ["Hít vào", "Thở ra"],
  "Xoay ngang để thấy đỉnh vòm hạ trong thì hít vào. Tách gân để kiểm tra bộ phận nào di chuyển nhờ cơ kéo.",
  (s) => {
    const { pulse, mesh, track } = s;
    const profiles = [
      [0, 2.14, 0.16],
      [0.773, 2.14, 0],
      [0, 0.77, 0],
      [0, 2.14, -0.16],
    ];
    profiles.forEach(([r0, r1, offset], i) => {
      const geo = new T.RingGeometry(r0 || 0.001, r1, 80, 20);
      const pos = geo.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const x = pos.getX(j),
          z = pos.getY(j),
          r = Math.hypot(x, z);
        const v = 1 - (r / 2.14) ** 2;
        const fibre = i === 1 ? 0.035 * Math.cos(Math.atan2(x, z) * 32) : 0;
        pos.setXYZ(j, x, 1.81 * v - 0.89 + offset + fibre, z * 0.72);
      }
      geo.computeVertexNormals();
      const obj = mesh(i, geo);
      track((t) => {
        const f = pulse(t);
        obj.scale.y = 1 - 0.46 * f;
        obj.position.y = (-0.89 + offset) * 0.46 * f;
      });
    });
    s.sample.rotation.x = 0.4;
    return [
      [0, 0.85, 0],
      [0, 0.23, 0],
      [0, -0.31, 0],
      [0, -0.85, 0],
    ];
  },
);
specimen(
  "lung",
  "Phổi · chùm phế nang",
  22.4,
  [
    [
      "Lưới mao mạch",
      0xa53839,
      "Máu từ các nhánh động mạch phổi nhận oxy khi qua mao mạch. Phía tím và đỏ minh họa chiều thay đổi mức oxy hóa.",
    ],
    [
      "Túi và vách phế nang",
      0xe9988a,
      "Tế bào type I tạo phần lớn bề mặt trao đổi. Tế bào type II tiết surfactant để giảm sức căng bề mặt.",
    ],
    [
      "Ống phế nang",
      0xe4b386,
      "Khí từ vùng tiểu phế quản hô hấp đi vào ống phế nang rồi đến các túi. Vách ống có nhiều phế nang mở vào.",
    ],
    [
      "Trao đổi khí",
      0x7ce7dc,
      "Dấu xanh tượng trưng cho oxy khuếch tán về phía máu. Dấu vàng là CO₂ khuếch tán về phía khí phế nang.",
    ],
  ],
  "Thông khí",
  ["Hít vào", "Thở ra"],
  "Tách mạng mao mạch, rồi ghép lại để theo dõi chiều của hai khí ở phế nang phía trước. Khuếch tán tiếp diễn trong cả hai thì.",
  (s) => {
    const { sample, tube, oval, track, pulse, flow, tau } = s;
    const sacs = [
      [0, -0.61, 0.72],
      [-0.97, -0.39, 0.34],
      [0.94, -0.47, 0.29],
      [0.59, 0.47, 0.12],
      [-0.61, 0.47, 0.05],
      [0, -0.38, -0.52],
    ];
    tube(
      2,
      [
        [0, 1.86, 0],
        [0, 1.18, 0],
        [0, 0.4, 0],
        [0, -0.24, 0],
      ],
      0.239,
    );
    for (const [x, y, z] of sacs) {
      tube(
        2,
        [
          [0, 0.36, 0],
          [x * 0.62, y * 0.68 + 0.1, z * 0.5],
          [x, y, z],
        ],
        0.166,
      );
      oval(1, [x, y, z], [0.69, 0.694, 0.68]);
      for (let j = 0; j < 4; j++) {
        const path = [];
        const phi = 0.66 * j + 0.27;
        for (let k = 0; k < 32; k++) {
          const a = (k * tau) / 32,
            r = 0.689 + 0.016 * Math.sin(a * 6 + phi);
          path.push([
            x + r * Math.sin(a) * Math.cos(phi),
            y + r * Math.cos(a),
            z + r * Math.sin(a) * Math.sin(phi),
          ]);
        }
        tube(0, path, 0.031, j < 2 ? 0x8d4662 : 0xbd453b, undefined, true);
      }
    }
    for (const side of [-1, 1]) {
      const path = [
        [side * 0.4, 1.76, 0.29],
        [side * 0.69, 1.08, 0.37],
        [side * 1.32, 0.34, 0.41],
        [side * 1.57, -0.39, 0.66],
        [side * 0.86, -1.01, 0.82],
        [0, -1.27, 0.98],
      ];
      tube(0, path, 0.084, side < 0 ? 0x784971 : 0xb83f39);
      flow(
        0,
        side < 0 ? path : path.reverse(),
        side < 0 ? 0xd892da : 0xff8267,
        0.098,
        2,
      );
    }
    flow(
      3,
      [
        [-0.12, -0.41, 1.196],
        [-0.37, -0.3, 1.41],
        [-0.69, -0.21, 1.42],
      ],
      0x70fff1,
      0.095,
      2,
    );
    flow(
      3,
      [
        [0.74, -0.3, 1.46],
        [0.39, -0.42, 1.47],
        [0.15, -0.52, 1.17],
      ],
      0xffd660,
      0.095,
      2,
    );
    track((t) => sample.scale.setScalar(1 + 0.107 * pulse(t)));
    return [
      [-0.54, 0.43, 0.4],
      [0.53, -0.36, 0.12],
      [-0.39, -0.42, -0.3],
      [0.22, 0.35, 0.38],
    ];
  },
);
specimen(
  "ovary",
  "Buồng trứng · nang noãn",
  27.2,
  [
    [
      "Bề mặt và áo trắng",
      0xe8bc99,
      "Biểu mô bề mặt nằm trên lớp mô liên kết đặc gọi là áo trắng. Bên dưới là vỏ buồng trứng.",
    ],
    [
      "Vỏ và nang nhỏ",
      0xce806d,
      "Vùng vỏ chứa các nang ở nhiều giai đoạn khác nhau. Phần lớn nang đi vào thoái triển.",
    ],
    [
      "Tủy và mạch",
      0xa34f53,
      "Vùng tủy có nhiều mô liên kết lỏng lẻo, mạch máu và thần kinh đi qua rốn buồng trứng.",
    ],
    [
      "Nang trội và noãn",
      0x68aba7,
      "Dưới tác động của đỉnh LH, nang trội có thể vỡ và giải phóng noãn bào II cùng các tế bào bao quanh.",
    ],
    [
      "Thể vàng",
      0xd9a132,
      "Sau phóng noãn, các tế bào còn lại tạo thể vàng tiết progesterone. Nếu không có thai, thể vàng thoái triển.",
    ],
  ],
  "Chu kỳ buồng trứng",
  ["Nang lớn", "Phóng noãn", "Pha hoàng thể"],
  "Kéo qua từng pha. Theo dõi cùng một vị trí thay đổi từ nang trội sang thể vàng. Mô phỏng không dự báo ngày phóng noãn.",
  (s) => {
    const { oval, cells, tube, random, tau, track } = s;
    sliceStack(
      s,
      contour(2, 1.32, (a) => 1 + 0.045 * Math.sin(4 * a)),
      [1, 0.935, 0.55],
      0.21,
    );
    for (let i = 0; i < 14; i++) {
      const a = 0.65 + i * 0.373,
        x = 1.46 * Math.cos(a),
        y = 0.927 * Math.sin(a),
        r = 0.075 + 0.146 * random();
      oval(1, [x, y, -0.105], r, 0x995454);
      oval(1, [x, y, -0.105 + r], r * 0.45, 0xfdcb89);
    }
    for (let j = -2; j <= 2; j++)
      tube(
        2,
        [
          [-1.5, -0.93, -0.12],
          [-0.86, -0.29, 0.08],
          [0, 0.14 * j, 0.14],
          [0.81, 0.19 * j, 0.04],
        ],
        0.039,
        j % 2 ? 0x963144 : 0x73526b,
      );
    const follicle = oval(3, [1.44, 0.11, 0.016], 0.4);
    const egg = oval(3, [1.64, 0.16, 0.4], 0.134, 0xffde99);
    const points = contour(
      0.352,
      0.337,
      (a) => 1 + 0.145 * Math.sin(6 * a),
      28,
    ).map(([x, y]) => [x, y, 0, 0.152]);
    const luteal = cells(4, points);
    luteal.position.set(1.41, 0.11, 0.1);
    track((t) => {
      const size = 0.11 + 0.47 * T.MathUtils.smoothstep(t, 0, 0.4);
      follicle.scale.setScalar(
        Math.max(0.001, size * (1 - T.MathUtils.smoothstep(t, 0.47, 0.67))),
      );
      const f = T.MathUtils.smoothstep(t, 0.37, 0.671);
      egg.position.set(1.51 + f * 1.03, 0.16 + 0.49 * f, size + 0.02);
      egg.scale.setScalar(
        Math.max(0.001, 0.127 * (1 - T.MathUtils.smoothstep(t, 0.64, 0.74))),
      );
      luteal.scale.setScalar(
        Math.max(
          0.001,
          T.MathUtils.smoothstep(t, 0.5, 0.74) *
            (1 - T.MathUtils.smoothstep(t, 0.87, 1)),
        ),
      );
    });
  },
  10,
);
specimen(
  "testis",
  "Tinh hoàn · ống sinh tinh",
  27.1,
  [
    [
      "Mô kẽ và tế bào Leydig",
      0xc78f66,
      "Tế bào Leydig nằm ngoài ống sinh tinh, đáp ứng với LH bằng cách sản xuất testosterone.",
    ],
    [
      "Màng đáy và tế bào quanh ống",
      0xe6bb91,
      "Màng đáy nâng đỡ biểu mô. Các tế bào dạng cơ quanh ống góp phần vận chuyển dịch trong lòng ống.",
    ],
    [
      "Biểu mô sinh tinh",
      0xc98a8c,
      "Tinh nguyên bào ở sát đáy. Tế bào dòng tinh trải qua giảm phân và biệt hóa trong các khoang do tế bào Sertoli nâng đỡ.",
    ],
    [
      "Khoang lòng ống",
      0x81b5ba,
      "Tinh trùng mới được giải phóng theo dịch đến lưới tinh rồi mào tinh, nơi tiếp tục trưởng thành.",
    ],
  ],
  "Sinh tinh",
  ["Sát màng đáy", "Biệt hóa", "Vào lòng ống"],
  "Theo dấu vàng từ màng đáy hướng vào lòng. Các giai đoạn trong nhiều tuần được rút gọn, dấu sáng không mô tả sự bơi của tế bào.",
  (s) => {
    const { tau, cells, oval, plate, tube, flow } = s;
    sliceStack(s, contour(1.74, 1.74), [1, 0.93, 0.863, 0.387], 0.18);
    const pool = [];
    for (let j = 0; j < 26; j++) {
      const a = (tau * j) / 26;
      for (let k = 0; k < 4; k++)
        pool.push([
          ...radial(a + 0.083 * (k % 2), 1.348 - 0.178 * k, -0.137),
          0.101,
        ]);
      if (j % 4 === 0) {
        flow(
          2,
          [
            radial(a, 1.49, 0.092),
            radial(a, 0.83, 0.083),
            radial(a, 0.396, 0.076),
          ],
          0xfede74,
          0.069,
        );
        oval(0, radial(a, 1.824, -0.48), 0.175, 0xbd775e);
      }
      if (j % 2 === 0) {
        oval(3, radial(a, 0.617, 0.036), 0.058, 0xede2ce);
        tube(
          3,
          [
            radial(a, 0.617, 0.03),
            radial(a + 0.15, 0.461, 0.04),
            radial(a, 0.319, 0.04),
          ],
          0.012,
          0xf8c684,
        );
      }
    }
    cells(2, pool);
  },
  10,
);
specimen(
  "uterus",
  "Tử cung · thành thân tử cung",
  27.2,
  [
    [
      "Thanh mạc",
      0xf3b297,
      "Phúc mạc phủ một phần mặt ngoài tử cung. Mẫu minh họa vùng thân có thanh mạc.",
    ],
    [
      "Cơ tử cung",
      0xad4e45,
      "Mạng bó cơ trơn dày tạo lực co trong hành kinh và chuyển dạ.",
    ],
    [
      "Nội mạc · lớp đáy",
      0x8f3640,
      "Phần đáy tồn tại sau hành kinh và là nguồn tái tạo phần chức năng.",
    ],
    [
      "Nội mạc · lớp chức năng",
      0xe7867e,
      "Estrogen thúc đẩy tăng sinh. Sau phóng noãn, progesterone giúp tuyến chuyển sang chế tiết. Khi các hormone giảm, phần chức năng bong ra.",
    ],
  ],
  "Nội mạc",
  ["Hành kinh", "Tăng sinh", "Chế tiết"],
  "Quan sát lớp chức năng thay đổi bề dày trong khi lớp đáy được giữ lại. Các pha được trình bày với thời lượng quy ước.",
  (s) => {
    const { tube, track, groups } = s;
    const spread = stratify(s, [1.25, 1.1, 0.14, -0.13, -1.23], () => 0);
    for (let j = 0; j < 12; j++) {
      const x = j * 0.33 - 1.836;
      const p = Array.from({ length: 24 }, (_, i) => [
        x + 0.072 * Math.sin(i * 0.76),
        -0.16 - 0.045 * i,
        0.962,
      ]);
      tube(3, p, 0.037, j % 2 ? 0x9e3138 : 0xf6c59c);
    }
    const layer = groups[3];
    track((t) => {
      const k =
        1 -
        0.75 * T.MathUtils.smoothstep(t, 0, 0.31) +
        0.75 * T.MathUtils.smoothstep(t, 0.34, 0.92);
      for (const m of layer.children) {
        m.scale.y = k;
        m.position.y = -0.13 * (1 - k);
      }
    });
    return spread;
  },
  10,
);
specimen(
  "mitochondrion",
  "Ty thể · hai lớp màng",
  3.2,
  [
    [
      "Màng ngoài",
      0xae7652,
      "Kênh porin cho nhiều chất tan nhỏ đi qua màng ngoài.",
    ],
    [
      "Khoang gian màng",
      0xf0be75,
      "Chuỗi chuyền electron bơm proton từ chất nền ra phía gian màng, tạo chênh lệch điện hóa.",
    ],
    [
      "Màng trong và mào",
      0xc96b45,
      "Màng trong gấp nếp tạo mào. Các phức hợp hô hấp và ATP synthase nằm trên màng này.",
    ],
    [
      "Chất nền ty thể",
      0xe29a64,
      "Nơi diễn ra nhiều bước chuyển hóa như chu trình acid citric. Đầu xúc tác của ATP synthase hướng vào chất nền.",
    ],
  ],
  "Dòng proton",
  ["Bơm H⁺ ra", "H⁺ trở về"],
  "Dấu xanh mô tả bơm proton, dấu vàng diễn tả dòng trở về qua ATP synthase. Hai dòng được tách thời gian để dễ quan sát.",
  (s) => {
    const { tube, flow, oval } = s;
    sliceStack(
      s,
      contour(2.22, 1.23, (a) => 1 + 0.043 * Math.sin(3 * a)),
      [1, 0.94, 0.82, 0.75],
      0.19,
    );
    for (let j = -2; j <= 2; j++) {
      const x = 0.632 * j,
        y = 0.9 * Math.sqrt(1 - (x / 1.8) ** 2),
        side = j % 2 ? 1 : -1;
      tube(
        2,
        [
          [x - 0.09, y * side, -0.083],
          [x - 0.11, -0.344 * side, 0.04],
          [x, -0.52 * side, 0.07],
          [x + 0.11, -0.35 * side, 0.068],
          [x + 0.12, y * side, -0.083],
        ],
        0.058,
      );
      oval(2, [x + 0.18, 0.19 * side, 0.09], 0.074, 0x804357);
      flow(
        2,
        [
          [x - 0.34, 0.2 * side, 0.145],
          [x - 0.13, 0.52 * side, 0.135],
          [x, y * side * 1.23, 0.13],
        ],
        0x69efde,
        0.062,
        1,
        0,
        0.5,
      );
      flow(
        3,
        [
          [x, y * side * 1.23, 0.132],
          [x + 0.18, 0.19 * side, 0.178],
          [x + 0.34, -0.11 * side, 0.15],
        ],
        0xffde68,
        0.065,
        1,
        0.5,
        1,
      );
    }
  },
  11,
);
