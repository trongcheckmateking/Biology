// Summaries of NCCIH fact sheets. Product form matters when comparing results.
const herbs = [
  {
    name: "Gừng",
    latin: "Zingiber officinale",
    slug: "ginger",
    form: "Thân rễ · Chế phẩm bổ sung",
    compound: "Gingerol và shogaol",
    evidence:
      "Có bằng chứng gừng có thể giảm buồn nôn và nôn trong thai kỳ. Đa số nghiên cứu sử dụng chế phẩm bổ sung. Kết quả với say tàu xe kém thuyết phục.",
    caution:
      "Có thể gây nóng rát, khó chịu ở bụng hoặc tiêu chảy. Người đang mang thai cần trao đổi với người phụ trách chăm sóc thai kỳ trước khi dùng chế phẩm bổ sung.",
    topic: 5,
  },
  {
    name: "Nghệ",
    latin: "Curcuma longa",
    slug: "turmeric",
    form: "Thân rễ · Nghệ và curcumin",
    compound: "Curcuminoid, gồm curcumin",
    evidence:
      "Một số tổng hợp nghiên cứu ghi nhận tín hiệu có lợi về đau và cứng khớp gối ở người thoái hóa khớp. Chế phẩm không đồng nhất nên khó đưa ra kết luận chắc chắn.",
    caution:
      "Có thể gây khó chịu tiêu hóa. Đã có báo cáo tổn thương gan với một số chế phẩm tăng hấp thu curcumin.",
    topic: 2,
  },
  {
    name: "Bạc hà cay",
    latin: "Mentha × piperita",
    slug: "peppermint-oil",
    form: "Tinh dầu · Viên bao tan trong ruột",
    compound: "Menthol và menthone",
    evidence:
      "Một số thử nghiệm ở người lớn mắc hội chứng ruột kích thích ghi nhận giảm đau bụng. Bằng chứng về viên chứa tinh dầu không thể áp dụng trực tiếp cho trà lá bạc hà.",
    caution:
      "Có thể gây ợ nóng, khó tiêu, buồn nôn hoặc dị ứng. Không bôi tinh dầu chứa menthol lên mặt trẻ nhỏ vì có nguy cơ ảnh hưởng hô hấp.",
    topic: 5,
  },
  {
    name: "Tỏi",
    latin: "Allium sativum",
    slug: "garlic",
    form: "Thân hành · Chế phẩm bổ sung",
    compound: "Các hợp chất lưu huỳnh, gồm allicin",
    evidence:
      "Ở người có cholesterol máu cao, một số chế phẩm tỏi có thể giảm nhẹ cholesterol toàn phần và LDL. Kết quả về huyết áp còn hạn chế.",
    caution:
      "Chế phẩm bổ sung có thể tăng nguy cơ chảy máu, đặc biệt khi dùng cùng thuốc chống đông hoặc aspirin. Tỏi sống bôi lên da có thể gây bỏng.",
    topic: 3,
  },
  {
    name: "Trà xanh",
    latin: "Camellia sinensis",
    slug: "green-tea",
    form: "Lá · Đồ uống và cao chiết",
    compound: "Catechin, gồm EGCG, và caffeine",
    evidence:
      "Các nghiên cứu về trà xanh và nguy cơ ung thư cho kết quả không nhất quán. Nghiên cứu dùng cao chiết không đại diện cho một tách trà thông thường.",
    caution:
      "Đã có báo cáo hiếm gặp về tổn thương gan, chủ yếu với cao chiết dạng viên. Trà xanh ở lượng cao có thể giảm nồng độ nadolol trong máu.",
    topic: 5,
  },
  {
    name: "Nhân sâm châu Á",
    latin: "Panax ginseng",
    slug: "asian-ginseng",
    form: "Rễ · Chế phẩm nhân sâm châu Á",
    compound: "Ginsenoside",
    evidence:
      "Một số nghiên cứu gợi ý lợi ích nhỏ với mệt mỏi thông thường. Kết quả chưa thống nhất và nghiên cứu trên hỗn hợp nhiều vị khó tách riêng tác dụng của sâm.",
    caution:
      "Mất ngủ là tác dụng phụ thường gặp. Có thể ảnh hưởng đông máu hoặc làm giảm đường huyết. Cần lưu ý tương tác khi dùng thuốc.",
    topic: 8,
  },
];

export { herbs };
