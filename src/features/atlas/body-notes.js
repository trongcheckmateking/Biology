export const stateNotes = {
  run: "Chạy bộ làm tăng nhu cầu oxy của cơ. Quan sát tay đánh ngược chân cùng bên, tim đập nhanh và cơ hoành hạ sâu hơn lúc nghỉ.",
  rest: "Nghỉ ngơi khi đang thức. Quan sát vài nhịp tim trong một lần hít vào và thở ra. Dùng trạng thái này làm mốc so sánh.",
  sleep:
    "Ngủ NREM ổn định. Nhịp tim và nhịp thở thường chậm, đều hơn lúc thức. Khi ngủ REM, hai nhịp này có thể thay đổi nhiều.",
  stress:
    "Căng thẳng cấp có thể khiến tim và nhịp thở tăng dù chân vẫn đứng yên. Đây là một ví dụ về đáp ứng giao cảm. Mỗi người có thể phản ứng khác nhau.",
};
export const validState = (value) =>
  Object.hasOwn(stateNotes, value) ? value : "run";
