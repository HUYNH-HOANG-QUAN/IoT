export const zone = { timeZone: "Asia/Ho_Chi_Minh" },
  time = (d) =>
    d.toLocaleTimeString("vi-VN", {
      ...zone,
      hour: "2-digit",
      minute: "2-digit",
    });
