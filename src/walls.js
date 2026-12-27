import { specimen } from "./specimens.js";
import { redCellGeometry } from "./physiology.js";
import * as T from "three";
// A longitudinal window through a tube. Each tunic has its own outer and
// inner surfaces, two cut edges and annular ends. No alpha sorting or masks.
function wallShell(x0, x1, inner, outer, gap, relief, segments = 40, arc = 72) {
  const positions = [],
    triangles = [];
  const point = (u, v, side) => {
    const x = x0 + (x1 - x0) * u,
      a = gap + v * (2 * Math.PI - 2 * gap);
    const r = (side ? outer : inner) + relief(x, a, side);
    return [x, r * Math.sin(a), r * Math.cos(a)];
  };
  function grid(n, m, fn) {
    const offset = positions.length / 3;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        positions.push(...fn(i / n, j / m));
        if (!i || !j) continue;
        const a = offset + i * (m + 1) + j,
          b = a - m - 1;
        triangles.push(b - 1, a - 1, a, b - 1, a, b);
      }
  }
  grid(segments, arc, (x, v) => point(x, v, 1));
  grid(segments, arc, (x, v) => point(1 - x, v, 0));
  for (const k of [0, 1]) {
    grid(1, arc, (d, v) => point(k, v, k ? 1 - d : d));
    grid(segments, 1, (x, d) => point(x, k, k ? d : 1 - d));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  return geo;
}
function hollow(s) {
  const { groups, id, mesh, track, sample, oval, pulse, flow, tau, cells } = s;
  sample.rotation.set(0.04, -0.57, 0.35, "ZXY");
  const blood = id === "artery" || id === "vein",
    air = id === "Trachea" || id === "bronchi";
  const gut = ["Jejunum", "colon", "Duodenum"].includes(id);
  const smooth = id === "Gallbladder" || id === "Urinary bladder";
  const valve = id === "vein";
  const last = groups.length - 1;
  const radii = {
    artery: [1.38, 1.17, 0.81, 0.72],
    vein: [1.34, 1.16, 1.03, 0.95],
    Trachea: [1.4, 1.26, 1.04, 0.91, 0.81],
    bronchi: [1.4, 1.25, 1.08, 0.92, 0.81],
    Oesophagus: [1.39, 1.28, 1.11, 0.94, 0.78, 0.62],
    Stomach: [1.42, 1.32, 1.17, 1.02, 0.86, 0.72, 0.56],
    Gallbladder: [1.38, 1.27, 1.11, 0.88, 0.72],
    Ureter: [1.39, 1.22, 0.96, 0.73, 0.56],
    "Urinary bladder": [1.38, 1.24, 0.88, 0.74, 0.61],
  }[id] || [1.4, 1.29, 1.15, 0.98, 0.82, 0.66];
  const walls = [];
  for (let i = 0; i < last; i++) {
    const end = (1.58 * i) / (last - 1) + 0.48;
    const folds = i === last - 1 && !air && !blood;
    const geo = wallShell(
      -2.44,
      end,
      radii[i + 1],
      radii[i],
      1.2 - (i * 0.33) / (last - 1),
      (x, a, outer) => {
        const b =
          0.016 * Math.sin(3 * x + 4 * a) + 0.009 * Math.sin(5 * x - 7 * a);
        if (!outer && folds) {
          const f = gut
            ? x * 15 + 1.3 * Math.cos(3 * a)
            : a * 11 + 1.1 * Math.sin(3 * x);
          return b - 0.085 * (1 + Math.sin(f));
        }
        if (outer && air && i === 1) return b - 0.052 * (1 + Math.cos(13 * x));
        if (outer && i > 0 && i < last - 1)
          return b + 0.014 * Math.sin(i === 1 ? 28 * a : 27 * x - 2 * a);
        return b;
      },
      gut ? 64 : 44,
      72,
    );
    const obj = mesh(i, geo);
    // Conservative bounds also cover the expanded phase when picking.
    geo.computeBoundingSphere();
    geo.boundingSphere.radius += 0.5;
    const dynamic = !blood && !air && !smooth;
    if (dynamic) geo.attributes.position.setUsage(T.DynamicDrawUsage);
    walls.push([obj, dynamic ? geo.attributes.position.array.slice() : null]);
  }
  // Stroke volume, airway tone, radial filling or a travelling squeeze.
  track((t) => {
    const centre = 5.85 * t - 3.1,
      systole = pulse(Math.min(1, t * 1.65));
    for (const [m, rest] of walls) {
      if (!rest) {
        // Uniform changes in radius need only a transform, not a vertex upload.
        let k = 1;
        if (blood) k += (valve ? -0.087 : 0.105) * systole;
        else if (id === "bronchi") k -= 0.14 * pulse(t);
        else if (smooth) k += (id === "Gallbladder" ? -0.18 : 0.18) * pulse(t);
        m.scale.set(1, k, k);
        continue;
      }
      const a = m.geometry.attributes.position;
      let prev = Infinity,
        k = 1;
      for (let j = 0; j < a.array.length; j += 3) {
        const x = rest[j];
        if (x !== prev) {
          prev = x;
          k =
            1 -
            0.25 *
              Math.exp(-(((x - centre) / 0.49) ** 2)) *
              Math.min(1, t * 10, (1 - t) * 10);
        }
        a.array[j + 1] = rest[j + 1] * k;
        a.array[j + 2] = rest[j + 2] * k;
      }
      a.needsUpdate = true;
    }
  });
  if (blood) {
    const disc = redCellGeometry(18, 20);
    for (let j = 0; j < 12; j++) {
      const cell = mesh(last, disc, null, j % 3 ? 0xb32128 : 0xd13a35);
      cell.scale.setScalar(0.091);
      track((t) => {
        // A short bolus crosses the venous valve only in its open interval.
        const f = valve
          ? T.MathUtils.smoothstep(t, 0.09 + j * 0.012, 0.398 + j * 0.012)
          : (t + j / 12) % 1;
        cell.position.set(
          -2.48 + 4.96 * f,
          (valve ? 0.18 : 0.26) * Math.sin(j * 9),
          0.32 * Math.sin(5 * j),
        );
        cell.rotation.set(
          0.8 + 0.4 * Math.cos(t * tau + j),
          2 * j,
          0.56 * Math.sin(t * tau + 2 * j),
        );
        cell.scale.setScalar(0.09 * Math.min(1, 15 * f, 15 * (1 - f)));
      });
    }
    if (valve)
      for (const side of [-1, 1]) {
        const flap = oval(
          last,
          [-0.12, side * 0.6, 0],
          [0.62, 0.055, 0.68],
          0xf4c7a3,
        );
        track((t) => {
          const close = 1 - pulse(Math.min(1, t * 1.65));
          flap.rotation.z = -side * (0.21 + close * 0.78);
          flap.position.y = side * (0.72 - 0.27 * close);
        });
      }
  } else if (air) {
    const hairs = [];
    for (let j = 0; j < 22; j++)
      for (let a = 1; a < 5.3; a += 0.15)
        hairs.push([
          j * 0.2 - 2.32,
          0.75 * Math.sin(a),
          0.75 * Math.cos(a),
          0.017,
          0.046,
          0.04,
        ]);
    const cilia = cells(last - 1, hairs, 0xffce95);
    for (let j = 0; j < 6; j++) {
      const speck = oval(last, [0, 0, 0], [0.13, 0.069, 0.072], 0xe9c15b);
      track((t) => {
        const f = (t + j / 6) % 1,
          a = 2.35 + j * 0.3;
        const r =
          (0.64 + 0.043 * Math.sin((f * 7 + j) * tau)) *
          (id === "Trachea" ? 1 : 1 - 0.14 * pulse(t));
        speck.position.set(2 - 4.33 * f, r * Math.sin(a), r * Math.cos(a));
      });
    }
    if (id === "bronchi")
      track((t) => {
        cilia.scale.set(1, 1 - 0.14 * pulse(t), 1 - 0.14 * pulse(t));
      });
  } else {
    if (id === "Jejunum" || id === "Duodenum") {
      // Villi face the lumen. Scale their band along with the local wall.
      const pts = [];
      for (let j = 0; j < 20; j++)
        for (let a = 1; a < 5.3; a += 0.15) {
          const x = -2.29 + j * 0.22;
          const r = 0.53 - 0.08 * Math.sin(x * 15 + 1.3 * Math.cos(3 * a));
          pts.push([x, r * Math.sin(a), r * Math.cos(a), 0.036, 0.063, 0.065]);
        }
      const villi = cells(last - 1, pts, 0xffad85);
      const mat = new T.Matrix4(),
        v = new T.Vector3();
      track((t) => {
        const centre = 5.85 * t - 3.1;
        pts.forEach(([x, y, z, a, b, c], j) => {
          const k =
            1 -
            0.25 *
              Math.exp(-(((x - centre) / 0.49) ** 2)) *
              Math.min(1, t * 10, (1 - t) * 10);
          mat.makeScale(a, b, c).setPosition(v.set(x, y * k, z * k));
          villi.setMatrixAt(j, mat);
        });
        villi.instanceMatrix.needsUpdate = true;
      });
    }
    const bolus = oval(last, [0, 0, 0], 1, undefined, "signal");
    track((t) => {
      const f =
        id === "Urinary bladder"
          ? Math.max(0, 2 * t - 1)
          : id === "Gallbladder"
            ? Math.min(1, 2 * t)
            : t;
      const k = Math.max(0.001, Math.min(1, f * 9, (1 - f) * 9));
      bolus.position.x = -2.51 + 5.15 * f;
      bolus.scale.set(0.56 * k, 0.33 * k, 0.33 * k);
    });
  }
  return groups.map((_, i) => [
    0.44 * (i - last / 2),
    0.43 * (last / 2 - i),
    0.1 * (last / 2 - i),
  ]);
}
const adventitia = [
  "Áo ngoài",
  0xd68e76,
  "Mô liên kết neo thành ống vào các mô lân cận. Các mạch nhỏ và dây thần kinh có thể đi qua đây.",
];
const serosa = [
  "Thanh mạc",
  0xecad8b,
  "Lá phúc mạc tạng có trung biểu mô và mô liên kết mỏng. Dịch thanh mạc giúp các mặt trượt lên nhau.",
];
const longitudinal = [
  "Cơ dọc ngoài",
  0xab4b42,
  "Các bó cơ chạy dọc trục ống. Khi co, chúng rút ngắn một đoạn và phối hợp với cơ vòng.",
];
const circular = [
  "Cơ vòng trong",
  0xd4775e,
  "Các sợi bao quanh lòng ống. Co cục bộ làm hẹp lòng, giãn ở phía trước giúp dịch đi tiếp.",
];
const submucosa = [
  "Dưới niêm mạc",
  0xe6bf8e,
  "Mô liên kết có mạch và đám rối thần kinh dưới niêm mạc, góp phần điều hòa bài tiết tại chỗ.",
];
const waveLabels = ["Đầu đoạn", "Co lan dọc", "Cuối đoạn"];
const bolus = [
  "Dịch trong lòng",
  0xeab352,
  "Dấu vàng mô tả chiều di chuyển của dịch. Lòng ống là một khoang, không phải một lớp của thành.",
];
for (const artery of [true, false]) {
  specimen(
    artery ? "artery" : "vein",
    artery ? "Động mạch cơ" : "Tĩnh mạch chi",
    20.1,
    [
      adventitia,
      [
        "Áo giữa",
        0xb74842,
        artery
          ? "Cơ trơn và các lá đàn hồi điều chỉnh khẩu kính. Lớp này dày hơn ở động mạch cơ so với tĩnh mạch cùng cỡ."
          : "Ít cơ trơn hơn ở động mạch cùng cỡ. Mạch dễ biến dạng khi cơ bên ngoài ép vào.",
      ],
      [
        "Áo trong",
        0xee9678,
        "Nội mô tiếp xúc trực tiếp với máu, trên lớp mô liên kết mỏng. Nội mô tạo tín hiệu điều hòa trương lực mạch.",
      ],
      artery
        ? [
            "Hồng cầu",
            0xac1f28,
            "Hồng cầu hình đĩa lõm hai mặt chuyển oxy nhờ hemoglobin. Dòng máu ở động mạch hệ thống đi từ tim về mô.",
          ]
        : [
            "Van và hồng cầu",
            0xd43b45,
            "Nếp gấp áo trong tạo van ở nhiều tĩnh mạch chi. Van mở theo chiều về tim và khép khi chênh áp đảo chiều.",
          ],
    ],
    artery ? "Mạch đập" : "Bơm cơ",
    artery
      ? ["Căng thành", "Đàn hồi", "Giữa hai nhịp"]
      : ["Ép mạch", "Hồi phục", "Khép van"],
    artery
      ? "Nhìn vào đầu ống và kéo thanh thời gian. So độ dày áo giữa với mẫu tĩnh mạch chi."
      : "Quan sát hai lá van. Khi khép, chúng hạn chế dòng ngược. Hồng cầu là dấu chỉ hướng dòng trong pha mở.",
    hollow,
  );
}
for (const trachea of [true, false]) {
  specimen(
    trachea ? "Trachea" : "bronchi",
    trachea ? "Khí quản · thành trước" : "Phế quản trong phổi",
    22.1,
    [
      adventitia,
      [
        "Sụn nâng đỡ",
        0xe9c690,
        trachea
          ? "Sụn trong hình chữ C hở về phía sau, nơi có cơ khí quản. Mẫu này chỉ lấy một phần thành."
          : "Các mảnh sụn trong nâng đỡ phế quản. Tiểu phế quản không còn sụn.",
      ],
      trachea
        ? [
            "Dưới niêm mạc",
            0xc37c69,
            "Tuyến thanh dịch và tuyến nhầy bổ sung nước, chất nhầy và protein vào dịch phủ đường thở.",
          ]
        : [
            "Cơ trơn",
            0xb7544b,
            "Cơ trơn phía trong sụn co làm giảm bán kính, tăng sức cản của đường dẫn khí.",
          ],
      [
        "Niêm mạc có lông chuyển",
        0xe8937f,
        "Biểu mô trụ giả tầng có tế bào tiết nhầy và tế bào có lông chuyển. Lông chuyển phối hợp đẩy nhầy về phía hầu.",
      ],
      [
        "Hạt trong lớp nhầy",
        0xe9c15b,
        "Hạt vàng đánh dấu bụi bị giữ ở bề mặt. Lớp dịch sát biểu mô giúp lông chuyển chuyển động.",
      ],
    ],
    trachea ? "Thải nhầy" : "Thanh thải và co cơ",
    trachea
      ? ["Về phía hầu", "Tiếp tục vận chuyển"]
      : ["Hẹp dần", "Giãn trở lại"],
    "Theo hạt vàng về đầu bên trái của đoạn ống. Chiều vận chuyển chất nhầy này khác với chiều khí đi vào phổi.",
    hollow,
  );
}
specimen(
  "Oesophagus",
  "Thực quản · đoạn ngực",
  23.3,
  [
    adventitia,
    longitudinal,
    circular,
    submucosa,
    [
      "Niêm mạc lát tầng",
      0xea967d,
      "Biểu mô lát tầng không sừng hóa chống ma sát. Nếp gấp dọc cho phép lòng mở khi có thức ăn đi qua.",
    ],
    bolus,
  ],
  "Nuốt",
  waveLabels,
  "Bóc áo ngoài. Theo dấu vàng đi trước vùng co hẹp. Cơ thành thực quản chuyển dần từ cơ vân sang cơ trơn khi đi xuống.",
  hollow,
);
specimen(
  "Stomach",
  "Dạ dày · thành thân vị",
  23.4,
  [
    serosa,
    longitudinal,
    circular,
    [
      "Cơ chéo trong",
      0x93453d,
      "Các bó cơ đi chếch bổ sung cho cơ vòng và cơ dọc, giúp nhào trộn thức ăn.",
    ],
    submucosa,
    [
      "Niêm mạc tuyến",
      0xdb7965,
      "Hố vị mở vào tuyến vị. Tế bào viền tiết HCl, tế bào chính tiết pepsinogen, tế bào nhầy bảo vệ bề mặt.",
    ],
    bolus,
  ],
  "Sóng trộn",
  waveLabels,
  "Tách lần lượt ba lớp cơ. Hình trải thành ống chỉ minh họa sóng co tiến về môn vị, bỏ qua dòng phụt ngược khi môn vị hẹp.",
  hollow,
);
for (const [id, title, outer, sub, lining, task] of [
  [
    "Duodenum",
    "Tá tràng · đoạn xuống",
    adventitia,
    [
      "Dưới niêm mạc",
      0xe6bf8e,
      "Tuyến Brunner tiết chất nhầy giàu bicarbonat bảo vệ phần đầu ruột non trước dịch chua.",
    ],
    "Nhung mao ngắn cùng các hốc tuyến tăng diện tích tiếp xúc với dưỡng trấp.",
    "Tìm lớp chứa tuyến Brunner. Vì sao dịch kiềm cần thiết khi thức ăn vừa rời dạ dày?",
  ],
  [
    "Jejunum",
    "Hỗng tràng",
    serosa,
    submucosa,
    "Nếp vòng có lõi dưới niêm. Nhung mao trên bề mặt chứa mao mạch và mạch bạch huyết trung tâm.",
    "Tìm nhung mao hướng vào lòng. Đối chiếu với kết tràng và mở bài tiêu hóa để xem đường hấp thu.",
  ],
  [
    "colon",
    "Kết tràng ngang",
    serosa,
    submucosa,
    "Niêm mạc không có nhung mao. Các hốc tuyến thẳng có nhiều tế bào hình đài tiết nhầy.",
    "So với hỗng tràng, bề mặt không có nhung mao. Sóng co minh họa vận chuyển, ngoài ra còn có co bóp phân đoạn.",
  ],
]) {
  specimen(
    id,
    title,
    23.5,
    [
      outer,
      id === "colon"
        ? [
            "Cơ dọc · dải cơ",
            0xab4b42,
            "Cơ dọc tập trung thành ba dải. Dải ngắn hơn chiều dài ruột góp phần tạo túi phình. Hình lấy đoạn qua một dải.",
          ]
        : longitudinal,
      circular,
      sub,
      ["Niêm mạc", 0xe18a72, lining],
      bolus,
    ],
    "Sóng co",
    waveLabels,
    task,
    hollow,
  );
}
specimen(
  "Gallbladder",
  "Túi mật · thành tự do",
  23.6,
  [
    serosa,
    [
      "Mô quanh cơ",
      0xd4a25f,
      "Mô liên kết mang mạch máu và mạch bạch huyết bao quanh lớp cơ.",
    ],
    [
      "Bó cơ trơn",
      0x9d6646,
      "Cơ trơn đan nhiều hướng. CCK sau bữa ăn thúc đẩy co túi mật.",
    ],
    [
      "Niêm mạc gấp nếp",
      0xafad62,
      "Biểu mô trụ đơn hấp thu nước và điện giải để cô đặc mật. Thành không có lớp dưới niêm điển hình.",
    ],
    [
      "Mật",
      0xafcc34,
      "Gan sản xuất mật. Túi mật dự trữ rồi tống mật theo đường mật về tá tràng.",
    ],
  ],
  "Tống mật",
  ["Co thành", "Thư giãn"],
  "So với ruột, lớp nào không có ở túi mật? Quan sát đoạn thành cuộn khi thể tích giảm.",
  hollow,
);
for (const bladder of [false, true]) {
  specimen(
    bladder ? "Urinary bladder" : "Ureter",
    bladder ? "Bàng quang · thành bên" : "Niệu quản · đoạn trên",
    25.2,
    [
      adventitia,
      bladder
        ? [
            "Cơ detrusor",
            0xad554b,
            "Bó cơ trơn đan chéo giúp thành giãn khi chứa và co khi đi tiểu.",
          ]
        : [
            "Cơ vòng ngoài",
            0xb76654,
            "Ở đoạn trên, lớp cơ vòng nằm ngoài lớp cơ dọc. Đoạn dưới còn có thêm cơ dọc ngoài.",
          ],
      bladder
        ? [
            "Lớp đệm",
            0xd0a379,
            "Mô liên kết bên dưới biểu mô giàu sợi mềm dẻo và mạch máu.",
          ]
        : [
            "Cơ dọc trong",
            0xda9277,
            "Cơ dọc phối hợp với cơ vòng để đưa từng lượng nước tiểu xuống bàng quang.",
          ],
      [
        "Niêm mạc chuyển tiếp",
        0xf4b999,
        "Tế bào dù ở bề mặt có thể dẹt ra khi căng mà vẫn duy trì hàng rào với nước tiểu.",
      ],
      [
        "Nước tiểu",
        0xe4c244,
        "Điểm sáng đánh dấu chiều vận chuyển của nước tiểu, không biểu diễn lưu lượng đo được.",
      ],
    ],
    bladder ? "Chứa và tống" : "Nhu động",
    bladder ? ["Giãn thành", "Tống xuất"] : waveLabels,
    bladder
      ? "Nhìn khẩu kính đoạn thành khi giãn. Dịch được tống ra ở pha sau, khi cơ detrusor co."
      : "So vị trí lớp cơ vòng và cơ dọc với thực quản. Sóng co vẫn có thể đẩy nước tiểu khi nằm.",
    hollow,
  );
}

export { wallShell };
