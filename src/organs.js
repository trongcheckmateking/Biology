import { specimen } from "./specimens.js";
// Cross sections of solid organs. Outlines are drawn in the plane of the
// section. Positive z is towards the observer, not the anatomical anterior.
function contour(rx, ry, profile = () => 1, n = 96) {
  return Array.from({ length: n }, (_, j) => {
    const a = (2 * Math.PI * j) / n,
      k = profile(a);
    return [rx * k * Math.cos(a), ry * k * Math.sin(a)];
  });
}
function kidneyShape(a) {
  return (
    1 - 0.49 * Math.exp(-((Math.sin(a / 2) * 6) ** 2)) + 0.034 * Math.sin(3 * a)
  );
}
function sliceStack(s, outline, scales, depth = 0.25) {
  const { plate, sample } = s;
  sample.rotation.set(0.19, -0.24, 0.07);
  scales.forEach((k, i) =>
    plate(
      i,
      outline.map(([x, y]) => [x * k, y * k]),
      (i - scales.length) * depth,
      depth - 0.007,
      undefined,
      undefined,
      0.024,
    ),
  );
}
function radial(a, r, z) {
  return [Math.cos(a) * r, Math.sin(a) * r, z];
}
specimen(
  "Kidney",
  "Thận · mặt cắt dọc",
  25.3,
  [
    [
      "Bao xơ",
      0xd0a07c,
      "Màng mô liên kết mỏng ôm mặt thận, ngăn cách nhu mô với mỡ quanh thận.",
    ],
    [
      "Vỏ thận",
      0xb6523f,
      "Chứa các tiểu thể thận và nhiều đoạn ống lượn. Vỏ kéo dài giữa các tháp thành cột thận.",
    ],
    [
      "Tủy thận · tháp thận",
      0x802e34,
      "Các ống góp hội tụ về nhú ở đỉnh tháp. Quai Henle góp phần tạo chênh lệch thẩm thấu trong tủy.",
    ],
    [
      "Đài nhỏ và đài lớn",
      0xe9b576,
      "Đài nhỏ hứng nước tiểu từ nhú. Nhiều đài nhỏ hợp thành đài lớn dẫn vào bể thận.",
    ],
    [
      "Bể thận và niệu quản",
      0xf6d392,
      "Bể thận thu nước tiểu rồi thuôn thành niệu quản. Phần này dẫn lưu sau khi dòng dịch đã qua nephron.",
    ],
  ],
  "Dẫn lưu",
  ["Ống góp", "Đài thận", "Xuống niệu quản"],
  "Tìm đỉnh mỗi tháp hướng vào đài nhỏ. Dấu vàng bắt đầu trong ống góp. Để học quá trình lọc xảy ra trước đó, mở bài Tiết niệu.",
  (s) => {
    const { tube, oval, plate, cells, flow, random } = s;
    sliceStack(s, contour(1.43, 1.97, kidneyShape), [1, 0.95], 0.41);
    const dots = [];
    for (let j = 0; j < 230; j++) {
      const a = 1.1 + random() * 4.2,
        r = 0.75 + random() * 0.169;
      dots.push([
        1.43 * r * Math.cos(a) * kidneyShape(a),
        1.97 * r * Math.sin(a) * kidneyShape(a),
        0.018,
        0.012 + 0.018 * random(),
      ]);
    }
    cells(1, dots, 0xe2976e);
    for (let j = 0; j < 8; j++) {
      const a = 0.91 + j * 0.633;
      const p = (f, d = 0, z = 0.08) => [
        1.43 * f * Math.cos(a + d),
        1.92 * f * Math.sin(a + d),
        z,
      ];
      const tip = p(0.395),
        left = p(0.74, -0.232),
        right = p(0.74, 0.232);
      plate(
        2,
        [tip, left, p(0.78), right],
        0.028,
        0.11,
        undefined,
        undefined,
        0.044,
      );
      for (let v = -3; v <= 3; v++)
        tube(
          2,
          [
            p(0.43, v * 0.014, 0.186),
            p(0.56, v * 0.041, 0.183),
            p(0.724, v * 0.063, 0.186),
          ],
          0.009,
          0xdb8271,
        );
      const join = [0.05, 0.55 * Math.sign(Math.sin(a)), 0.19];
      tube(
        3,
        [p(0.38, 0, 0.16), p(0.29, 0, 0.15), join, [0.32, 0.01, 0.21]],
        0.071,
      );
      oval(3, p(0.37, 0, 0.18), [0.129, 0.105, 0.092]);
      flow(
        3,
        [
          p(0.72, 0, 0.225),
          p(0.4, 0, 0.233),
          p(0.29, 0, 0.251),
          [...join.slice(0, 2), 0.28],
          [0.33, 0, 0.36],
        ],
        0xffde63,
        0.05,
        1,
        0,
        0.68,
      );
    }
    oval(4, [0.39, -0.07, 0.24], [0.37, 0.43, 0.17]);
    const out = [
      [0.45, -0.14, 0.24],
      [0.87, -0.35, 0.24],
      [1.02, -0.84, 0.26],
      [1.24, -2.03, 0.25],
    ];
    tube(4, out, 0.11);
    flow(
      4,
      out.map(([x, y, z]) => [x, y, z + 0.14]),
      0xffe574,
      0.073,
      1,
      0.66,
      1,
    );
    return s.groups.map((_, i) => [(i - 2) * 0.37, 0, (i - 2) * 0.45]);
  },
);
specimen(
  "adrenal",
  "Tuyến thượng thận",
  17.6,
  [
    ["Bao tuyến", 0xb27b52, "Bao liên kết đưa các nhánh mạch vào vỏ tuyến."],
    [
      "Vỏ · vùng cầu",
      0xe8af55,
      "Tế bào thành cụm tiết aldosterone, tham gia giữ natri và điều hòa kali. Angiotensin II và kali là tín hiệu quan trọng.",
    ],
    [
      "Vỏ · vùng bó",
      0xf8ce8c,
      "Các dải tế bào giàu lipid tiết cortisol dưới tác động của ACTH. Đây là vùng dày nhất của vỏ.",
    ],
    [
      "Vỏ · vùng lưới",
      0xb95f49,
      "Dải tế bào đan nhau tạo androgen thượng thận như DHEA.",
    ],
    [
      "Tủy thượng thận",
      0x80473e,
      "Tế bào ưa crôm nhận tín hiệu giao cảm và phóng thích adrenaline cùng noradrenaline vào máu.",
    ],
  ],
  "Đáp ứng tủy",
  ["Xung giao cảm", "Tiết catecholamine", "Vào tĩnh mạch"],
  "Theo đường điện màu vàng đến tủy rồi tìm dấu sáng vào mạch. So sánh đáp ứng này với trục ACTH của vùng bó.",
  (s) => {
    const { tube, flow, oval, cells, random, tau } = s;
    const shape = (a) => 1 - 0.102 * Math.sin(3 * a) + 0.04 * Math.sin(5 * a);
    sliceStack(s, contour(2, 1.55, shape), [1, 0.945, 0.831, 0.54, 0.42], 0.18);
    const f = (a, r, z) => [
      2 * r * Math.cos(a) * shape(a),
      1.55 * r * Math.sin(a) * shape(a),
      z,
    ];
    const cells1 = [],
      cells2 = [];
    for (let j = 0; j < 84; j++) {
      const a = (j * tau) / 84;
      cells1.push([...f(a, 0.898, -0.5), 0.044 + random() * 0.031]);
      for (let d = 0; d < 5; d++)
        cells2.push([...f(a, 0.59 + d * 0.048, -0.333), 0.031, 0.046, 0.028]);
    }
    cells(1, cells1, 0xe69248);
    cells(2, cells2, 0xdd9d60);
    const nerve = [
      [-2.15, -0.95, 0.17],
      [-1.21, -0.44, 0.15],
      [-0.73, -0.29, 0.16],
      [-0.33, 0, 0.21],
    ];
    tube(4, nerve, 0.044, 0xe8bd4f);
    flow(4, nerve, 0xffe375, 0.085, 1, 0, 0.34);
    const pool = [];
    for (let j = 0; j < 55; j++) {
      const a = j * 2.4,
        r = 0.36 * Math.sqrt(j / 55);
      pool.push([...f(a, r, 0.045), 0.078]);
    }
    cells(4, pool, 0xa45141);
    const vein = [
      [0.01, 0, 0.11],
      [0.54, -0.18, 0.12],
      [1.06, -0.73, 0.16],
      [1.18, -1.56, 0.19],
    ];
    tube(4, vein, 0.109, 0x754d75);
    for (let j = 0; j < 7; j++)
      flow(
        4,
        [f(j * 0.9, 0.32, 0.17), [0, 0, 0.23]],
        0x6befd2,
        0.047,
        1,
        0.33,
        0.67,
      );
    flow(
      4,
      vein.map(([x, y, z]) => [x, y, z + 0.12]),
      0x6befd2,
      0.072,
      1,
      0.64,
      1,
    );
  },
);
specimen(
  "Liver",
  "Gan · tiểu thùy cổ điển",
  23.6,
  [
    [
      "Bè tế bào gan",
      0xb8503e,
      "Tế bào gan xếp thành bè giữa các xoang. Mặt tiếp xúc xoang trao đổi chất với máu, mặt khác tạo vi quản mật.",
    ],
    [
      "Bộ ba cửa",
      0x715776,
      "Góc tiểu thùy có nhánh tĩnh mạch cửa lớn, nhánh động mạch gan nhỏ và ống mật. Màu tím, đỏ, xanh phân biệt ba đường.",
    ],
    [
      "Xoang và tĩnh mạch trung tâm",
      0x843946,
      "Máu từ ngoại vi trộn trong xoang rồi đổ vào tĩnh mạch trung tâm. Tế bào Kupffer tham gia dọn mảnh vụn.",
    ],
    [
      "Đường mật",
      0x7c9c45,
      "Vi quản giữa hai tế bào gan đưa mật ra các ống mật ở ngoại vi. Hệ này tách biệt với lòng xoang máu.",
    ],
  ],
  "Máu và mật",
  ["Máu vào tâm", "Mật ra ngoại vi"],
  "Đối chiếu dấu đỏ đi từ góc vào tâm và dấu xanh đi ngược ra cửa. Hai dòng tồn tại đồng thời, được tách thời gian để dễ theo dõi.",
  (s) => {
    const { tau, plate, tube, oval, flow, cells, random, sample } = s;
    sample.rotation.set(0.46, -0.12, 0.15);
    const hepatocytes = [],
      nuclei = [];
    for (let j = 0; j < 6; j++) {
      const a = (tau * j) / 6;
      const corners = [
        radial(a + 0.08, 0.35, 0),
        radial(a + 0.07, 1.84, 0),
        radial(a + 0.52, 1.73, 0),
        radial(a + 0.98, 1.84, 0),
        radial(a + 0.967, 0.35, 0),
      ];
      plate(0, corners, -0.53, 0.59);
      for (let row = 0; row < 6; row++)
        for (let k = 0; k < row + 2; k++) {
          const [x, y] = radial(
            a + 0.115 + (0.82 * (k + 0.5)) / (row + 2),
            0.464 + row * 0.228,
            0.17,
          );
          hepatocytes.push([x, y, 0.119, 0.126, 0.116, 0.128]);
          nuclei.push([x, y, 0.241, 0.043]);
        }
      for (const [d, r, c] of [
        [0, 0.16, 0x6e5779],
        [-0.12, 0.09, 0xd45436],
        [0.12, 0.086, 0x618735],
      ]) {
        tube(1, [radial(a + d, 2.04, -0.65), radial(a + d, 2.04, 0.28)], r, c);
      }
      const path = [
        radial(a, 2, 0.13),
        radial(a - 0.033, 1.4, 0.16),
        radial(a + 0.06, 0.88, 0.15),
        radial(a, 0.23, 0.16),
      ];
      tube(2, path, 0.086);
      flow(
        2,
        path.map(([x, y, z]) => [x, y, z + 0.099]),
        0xff7150,
        0.07,
        1,
        0,
        0.51,
      );
      const bile = [
        radial(a + 0.48, 0.38, 0.26),
        radial(a + 0.46, 1.1, 0.26),
        radial(a + 0.32, 1.52, 0.28),
        radial(a + 0.12, 2.07, 0.31),
      ];
      tube(3, bile, 0.028);
      flow(3, bile, 0xcbef52, 0.071, 1, 0.5, 1);
    }
    cells(0, hepatocytes, 0xc16648);
    cells(0, nuclei, 0x813c43);
    tube(
      2,
      [
        [0, 0, -0.87],
        [0, 0, 0.39],
      ],
      0.266,
    );
  },
);
specimen(
  "cord",
  "Tủy sống · lát ngang",
  13.2,
  [
    [
      "Màng mềm",
      0xd3836b,
      "Lớp màng não tủy trong cùng áp sát bề mặt. Hình lược bỏ màng cứng và màng nhện bên ngoài.",
    ],
    [
      "Chất trắng",
      0xf7d6a1,
      "Bao quanh chất xám, gồm các bó sợi dẫn truyền lên và xuống. Myelin góp phần tạo màu sáng.",
    ],
    [
      "Chất xám và ống trung tâm",
      0x995146,
      "Sừng sau tiếp nhận thông tin cảm giác. Sừng trước chứa neuron vận động. Ống trung tâm ở giữa chứa dịch não tủy.",
    ],
    [
      "Rễ sau và hạch gai",
      0xdeaa60,
      "Thân neuron cảm giác nằm ở hạch rễ sau. Nhánh trung tâm đưa tín hiệu vào phía sau tủy.",
    ],
    [
      "Rễ trước",
      0xd67943,
      "Sợi trục của neuron vận động đi ra qua rễ trước. Rễ trước và rễ sau hợp thành dây thần kinh sống.",
    ],
  ],
  "Cung phản xạ",
  ["Cảm giác vào", "Qua interneuron", "Vận động ra"],
  "Phía sau ở trên. Theo tín hiệu vàng vào sừng sau, chuyển qua neuron trung gian rồi đi ra rễ trước. Đây là sơ đồ phản xạ đa synapse.",
  (s) => {
    const { tube, oval, flow, plate } = s;
    const shape = (a) =>
      1 -
      0.16 *
        Math.exp(-((Math.cos(a) * 12) ** 2)) *
        (Math.sin(a) < 0 ? 1 : 0.25);
    sliceStack(s, contour(1.71, 1.39, shape), [1, 0.953], 0.37);
    const wing = [
      [0, 0.165],
      [0.41, 0.21],
      [0.95, 0.99],
      [0.92, 0.71],
      [0.64, 0.13],
      [1.02, -0.41],
      [0.97, -0.68],
      [0.75, -0.83],
      [0.47, -0.75],
      [0.31, -0.22],
      [0, -0.15],
    ];
    plate(
      2,
      wing.concat(
        wing
          .slice(1, -1)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ),
      0.02,
      0.167,
    );
    oval(2, [0, 0, 0.2], [0.085, 0.067, 0.034], 0x633c43);
    for (const side of [-1, 1]) {
      const root = [
        [2.66, 0, 0],
        [2.32, 0.31, 0],
        [1.9, 0.82, 0.02],
        [1.4, 0.99, 0.06],
        [0.86, 0.79, 0.21],
      ];
      const motor = [
        [0.71, -0.54, 0.23],
        [1.22, -0.97, 0.07],
        [2.05, -0.69, 0.02],
        [2.69, 0, 0],
      ];
      for (const p of [...root, ...motor]) p[0] *= side;
      oval(3, [side * 1.92, 0.795, 0.01], [0.29, 0.185, 0.16]).rotation.z =
        -side * 0.56;
      tube(3, root, 0.089);
      tube(4, motor, 0.089);
      if (side === 1) {
        const link = [
          [0.86, 0.79, 0.22],
          [0.5, 0.09, 0.24],
          [0.71, -0.54, 0.24],
        ];
        tube(2, link, 0.034, 0xf1ae56);
        for (const [i, path, start] of [
          [3, root, 0],
          [2, link, 1],
          [4, motor, 2],
        ])
          flow(
            i,
            path.map(([x, y, z]) => [x, y, z + 0.16]),
            0xffdd64,
            0.103,
            1,
            start / 3,
            (start + 1) / 3,
          );
      }
    }
  },
);
specimen(
  "Spleen",
  "Lách · tủy đỏ và tủy trắng",
  21.1,
  [
    [
      "Bao và bè lách",
      0x905274,
      "Bao liên kết đưa các bè mang mạch đi sâu vào nhu mô. Lách nhận máu qua động mạch lách.",
    ],
    [
      "Tủy đỏ",
      0x933b4b,
      "Dây lách và xoang tĩnh mạch tham gia lọc hồng cầu. Hồng cầu kém biến dạng dễ bị giữ lại và được đại thực bào xử lý.",
    ],
    [
      "Tủy trắng",
      0xdab2af,
      "Bao lympho quanh tiểu động mạch giàu tế bào T. Nang lympho tập trung tế bào B nhận diện kháng nguyên trong máu.",
    ],
    [
      "Nhánh động mạch và xoang",
      0xcf4741,
      "Tiểu động mạch chạy qua tủy trắng rồi phân nhánh. Máu qua tủy đỏ được thu về hệ tĩnh mạch.",
    ],
  ],
  "Tuần hoàn lách",
  ["Tiểu động mạch", "Qua tủy đỏ", "Về tĩnh mạch"],
  "Bóc tủy đỏ để thấy các đảo tủy trắng quanh mạch. Lách lọc máu, còn hạch lọc bạch huyết.",
  (s) => {
    const { oval, tube, flow, cells, random, tau } = s;
    sliceStack(
      s,
      contour(
        1.98,
        1.4,
        (a) => 1 - 0.12 * Math.cos(3 * a) + 0.06 * Math.sin(4 * a),
      ),
      [1, 0.929],
      0.39,
    );
    const field = [];
    for (let i = 0; i < 230; i++) {
      const a = random() * tau,
        r = Math.sqrt(random()) * 0.81;
      field.push([
        1.97 * r * Math.cos(a),
        r * 1.39 * Math.sin(a),
        0.009,
        0.022 + 0.055 * random(),
      ]);
    }
    cells(1, field, 0x792939);
    const origin = [2.1, -0.06, 0.11],
      end = [2.1, -0.44, 0.12];
    for (const [x, y] of [
      [-1.48, 0.31],
      [-0.95, -0.64],
      [-0.53, 0.74],
      [0.07, -0.72],
      [0.64, 0.69],
      [0.21, 0.11],
    ]) {
      oval(2, [x, y, 0.076], [0.237, 0.195, 0.137]);
      const a = [
        origin,
        [0.96, -0.01, 0.1],
        [x + 0.24, y - 0.11, 0.17],
        [x, y, 0.21],
        [x - 0.27, y + 0.17, 0.09],
      ];
      const b = [
        [x - 0.27, y + 0.17, 0.09],
        [x + 0.39, y + 0.23, 0.089],
        [0.95, -0.25, 0.08],
        end,
      ];
      tube(3, a, 0.043);
      tube(3, b, 0.038, 0x664673);
      flow(
        3,
        a.map(([x, y, z]) => [x, y, z + 0.05]),
        0xff9955,
        0.061,
        1,
        0,
        0.53,
      );
      flow(
        3,
        b.map(([x, y, z]) => [x, y, z + 0.059]),
        0xde81aa,
        0.062,
        1,
        0.53,
        1,
      );
    }
  },
);
specimen(
  "node",
  "Hạch bạch huyết",
  21.1,
  [
    [
      "Bao và mạch đến",
      0x84a888,
      "Nhiều mạch đến đổ vào xoang ngay dưới bao ở mặt lồi. Tế bào trình diện kháng nguyên có thể vào theo dòng này.",
    ],
    [
      "Vỏ ngoài · nang lympho",
      0x567e72,
      "Nang giàu lympho B. Khi có đáp ứng phù hợp, tâm mầm hình thành, nơi các dòng tế bào B được chọn lọc.",
    ],
    [
      "Vùng cận vỏ",
      0x7cb6a0,
      "Giàu tế bào T, tế bào tua và các tiểu tĩnh mạch nội mô cao, nơi nhiều lympho bào từ máu vào hạch.",
    ],
    [
      "Tủy và mạch đi",
      0xd4bb7d,
      "Dây tủy chứa tương bào. Dịch qua xoang tủy rồi rời hạch bằng mạch đi tại rốn hạch.",
    ],
  ],
  "Dòng bạch huyết",
  ["Qua bao", "Qua xoang", "Rời rốn hạch"],
  "Lần theo các dấu xanh. Tách vùng vỏ để tìm các nang B, rồi so hướng mạch đến và mạch đi với lách.",
  (s) => {
    const { tube, oval, flow } = s;
    sliceStack(
      s,
      contour(1.66, 1.92, kidneyShape),
      [1, 0.91, 0.66, 0.44],
      0.22,
    );
    for (let j = 0; j < 10; j++) {
      const a = 0.81 + 0.514 * j;
      const x = 1.29 * Math.cos(a),
        y = 1.47 * Math.sin(a);
      oval(1, [x, y, -0.401], 0.168, 0xdcc7a6);
      if (j % 3) continue;
      const origin = [2.24 * Math.cos(a), 2.42 * Math.sin(a), -0.47];
      const path = [
        origin,
        [x * 1.22, y * 1.2, -0.4],
        [x * 0.85, y * 0.78, -0.08],
        [x * 0.43, y * 0.43, 0.035],
        [0.19, 0.04, 0.04],
      ];
      tube(0, path.slice(0, 2), 0.087);
      tube(2, path.slice(1), 0.05, 0xbcd9ad);
      flow(2, path, 0x6fffe4, 0.081, 1, 0, 0.67);
    }
    const out = [
      [0.13, 0.03, 0.05],
      [0.73, -0.05, 0.04],
      [1.98, -0.23, 0.12],
    ];
    tube(3, out, 0.132);
    flow(
      3,
      out.map(([x, y, z]) => [x, y, z + 0.14]),
      0x6fffe4,
      0.099,
      1,
      0.667,
      1,
    );
  },
  9,
);
specimen(
  "Thyroid gland",
  "Tuyến giáp · nang tuyến",
  17.4,
  [
    [
      "Mạng mao mạch",
      0xc75048,
      "Mao mạch bao quanh nang. TSH từ thùy trước tuyến yên đến cực đáy của tế bào nang theo máu.",
    ],
    [
      "Biểu mô nang",
      0xbc6b77,
      "Một hàng tế bào lấy lại thyroglobulin từ chất keo. Sau phân giải, T3 và T4 được đưa ra phía mao mạch.",
    ],
    [
      "Chất keo",
      0xe1a744,
      "Lòng nang chứa thyroglobulin đã gắn iod. Đây là kho dự trữ ngoại bào của tiền chất hormone giáp.",
    ],
  ],
  "Giải phóng T3/T4",
  ["Thu nhận chất keo", "Xử lý nội bào", "Đưa vào máu"],
  "Quan sát đường đi từ lòng nang qua tế bào. T3 và T4 được tiết ở phía đối diện với lòng nang.",
  (s) => {
    const { tube, flow, oval, tau, cells, sample } = s;
    sample.rotation.set(0.22, -0.33, 0.1);
    oval(2, [0, 0, -0.15], [1.18, 1.18, 0.66]);
    const ep = [],
      nu = [];
    for (let j = 0; j < 27; j++) {
      const a = (tau * j) / 27;
      ep.push([...radial(a, 1.36, 0), 0.236, 0.235, 0.38]);
      nu.push([...radial(a, 1.41, 0.353), 0.098, 0.098, 0.053]);
      if (j % 6 === 0)
        flow(
          1,
          [
            radial(a, 0.85, 0.37),
            radial(a, 1.35, 0.477),
            radial(a, 1.85, 0.22),
          ],
          0x7af2d6,
          0.077,
        );
    }
    cells(1, ep);
    cells(1, nu, 0x733659);
    for (const side of [-1, 1]) {
      const path = [];
      for (let j = 0; j < 75; j++) {
        const a = (j * tau) / 75;
        path.push(
          radial(
            a,
            1.822 + 0.072 * Math.sin(7 * a),
            0.13 + side * 0.27 * Math.sin(8 * a),
          ),
        );
      }
      tube(0, path, 0.079, side === 1 ? 0xc9433d : 0x804462, undefined, true);
    }
  },
);
specimen(
  "pituitary",
  "Tuyến yên · hai đường tiết",
  17.3,
  [
    [
      "Cuống và sợi trục",
      0xe3be7a,
      "Cuống liên hệ với vùng hạ đồi. ADH và oxytocin được tổng hợp tại thân neuron rồi đi theo sợi trục xuống thùy sau.",
    ],
    [
      "Hệ cửa hạ đồi – yên",
      0x924864,
      "Mạch cửa nối hai mạng mao mạch. Hormone giải phóng hoặc ức chế từ hạ đồi điều khiển thùy trước.",
    ],
    [
      "Thùy trước",
      0xc86c69,
      "Tế bào tuyến tổng hợp các hormone như TSH, ACTH và GH. TSH điều hòa tế bào nang tuyến giáp.",
    ],
    [
      "Thùy sau",
      0xe1a975,
      "Các đầu tận thần kinh dự trữ và phóng thích ADH cùng oxytocin vào mao mạch.",
    ],
  ],
  "Tín hiệu hạ đồi",
  ["Từ hạ đồi", "Đến hai thùy", "Vào máu"],
  "So đường đỏ của hệ cửa đến thùy trước với bó sợi vàng đến thùy sau. Hai thùy khác nhau về nguồn gốc hormone.",
  (s) => {
    const { tube, oval, flow, cells, random } = s;
    oval(2, [-0.67, -0.73, 0], [1.21, 1.04, 0.9]);
    oval(3, [0.85, -0.65, 0.02], [0.84, 0.95, 0.75]);
    tube(
      0,
      [
        [0.84, -0.53, 0],
        [0.42, 0.51, 0],
        [0.18, 1.55, 0],
      ],
      0.31,
    );
    for (let j = 0; j < 6; j++) {
      const x = -1.47 + 0.31 * j;
      const venule = [
        [-0.54 + 0.12 * j, 1.66, 0.51],
        [-0.31 + 0.07 * j, 1.23, 0.5],
        [-0.51 + 0.07 * j, 0.43, 0.56],
        [x, -0.41, 0.92],
        [x + 0.12, -1.19, 0.83],
        [-0.61, -1.86, 0.41],
      ];
      const nerve = [
        [0.08 * j, 1.72, 0.37],
        [0.09 * j, 0.85, 0.37],
        [0.67, 0.04, 0.56],
        [0.49 + 0.19 * j, -0.48, 0.78],
        [0.47 + 0.16 * j, -1.13, 0.76],
      ];
      tube(1, venule, 0.04);
      tube(0, nerve, 0.031);
      oval(3, nerve.at(-1), 0.081, 0xe4b35a);
      if (j % 2 === 0) {
        flow(1, venule, 0xff9671, 0.068);
        flow(0, nerve, 0xffde64, 0.062, 1, 0, 0.68);
      }
    }
    const drain = [
      [0.54, -1.15, 0.78],
      [1.11, -1.23, 0.74],
      [1.51, -1.56, 0.41],
    ];
    tube(3, drain, 0.065, 0x913453);
    flow(
      3,
      drain.map(([x, y, z]) => [x, y, z + 0.087]),
      0x7cf6dd,
      0.08,
      1,
      0.66,
      1,
    );
    return [
      [0.57, 0.44, 0],
      [-0.59, 0.42, 0.1],
      [-0.45, -0.23, 0],
      [0.45, -0.23, 0],
    ];
  },
);
specimen(
  "Pancreas",
  "Tụy · nang và đảo tụy",
  23.6,
  [
    [
      "Nang ngoại tiết",
      0xd37d48,
      "Tế bào nang xếp quanh một lòng hẹp, phóng thích enzym hoặc tiền enzym vào hệ thống ống.",
    ],
    [
      "Ống tụy",
      0xd2bb7e,
      "Tế bào ống tiết dịch giàu bicarbonat. Dịch mang enzym về tá tràng để tham gia tiêu hóa.",
    ],
    [
      "Đảo tụy",
      0xf3b099,
      "Cụm tế bào nội tiết nằm giữa các nang. Tế bào beta tiết insulin, tế bào alpha tiết glucagon.",
    ],
    [
      "Mao mạch đảo tụy",
      0xb03647,
      "Hormone đi thẳng vào máu qua hệ mao mạch dày đặc, tách biệt với hệ thống ống tụy.",
    ],
  ],
  "Hai đường bài tiết",
  ["Dịch vào ống", "Hormone vào máu"],
  "Theo dấu vàng từ các nang vào ống, rồi dấu xanh từ đảo vào máu. Hai đường được phát lần lượt để phân biệt đích đến.",
  (s) => {
    const { cells, tube, flow, oval, tau, random } = s;
    const acini = [],
      islets = [],
      nuclei = [];
    for (let j = 0; j < 7; j++) {
      const a = 1.14 + j * 0.655,
        x = 1.48 * Math.cos(a),
        y = 1.47 * Math.sin(a);
      for (let n = 0; n < 10; n++) {
        const b = (n * tau) / 10;
        acini.push([
          x + 0.293 * Math.cos(b),
          y + 0.293 * Math.sin(b),
          0.09,
          0.192,
          0.179,
          0.219,
        ]);
        nuclei.push([
          x + 0.33 * Math.cos(b),
          y + 0.33 * Math.sin(b),
          0.293,
          0.056,
        ]);
      }
      const path = [
        [x, y, 0.24],
        [0.68 * x, 0.68 * y, -0.05],
        [0.34, -0.32, -0.12],
        [1.24, -0.38, 0.11],
        [2.1, -0.69, 0.23],
      ];
      tube(1, path, 0.077);
      flow(
        1,
        path.map(([x, y, z]) => [x, y, z + 0.103]),
        0xffdc52,
        0.068,
        1,
        0,
        0.5,
      );
    }
    cells(0, acini);
    cells(0, nuclei, 0x955641);
    for (let j = 0; j < 53; j++) {
      const a = j * 2.4,
        r = 0.72 * Math.sqrt(j / 52);
      islets.push([
        r * Math.cos(a),
        r * Math.sin(a),
        0.29 + random() * 0.131,
        0.134,
      ]);
    }
    cells(2, islets);
    const route = [
      [-0.64, 0.22, 0.53],
      [0, -0.19, 0.57],
      [0.43, 0.16, 0.58],
      [1.19, 0.44, 0.34],
      [2.17, 0.23, 0.16],
    ];
    tube(3, route, 0.064);
    flow(
      3,
      route.map(([x, y, z]) => [x, y, z + 0.074]),
      0x5bffdc,
      0.09,
      1,
      0.5,
      1,
    );
  },
);

export { sliceStack, contour, radial };
