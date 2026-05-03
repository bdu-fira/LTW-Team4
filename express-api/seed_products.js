const mysql = require("mysql2/promise");

const products = [
  // APPLE (Brand 1)
  {
    name: "iPhone 15 Pro Max 256GB | Chính hãng VN/A",
    price: 29490000,
    description: "Sử dụng khung viền Titan chuẩn hàng không vũ trụ siêu nhẹ, siêu bền vững. Nút Action Button hoàn toàn mới tự do tuỳ chỉnh lối tắt thay thế cần gạt rung truyền thống. Màn hình Super Retina XDR 6.7 inch 120Hz ProMotion có độ sáng ngoài trời lên tới 2000 nits. Vi xử lý Apple A17 Pro (3nm) hỗ trợ dò tia phần cứng ray tracing mạnh mẽ nhất trong thế giới smartphone hiện nay. Camera chính 48MP và đặc biệt ống kính Telephoto zoom quang 5x độc quyền trên dòng Pro Max cho bạn bắt trọn mọi khoảnh khắc từ xa.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-15-pro-max_3.png",
    brand_id: 1, category_id: 1, voucher_id: null,
    specs: JSON.stringify({
      "Kích thước màn hình": "6.7 inches",
      "Độ phân giải màn hình": "2796 x 1290-pixel ở 460 ppi",
      "Camera sau": "Camera chính 48MP, 24 mm, khẩu độ ƒ/1.78\nCamera Góc Siêu Rộng 12MP, 13 mm, khẩu độ ƒ/2.2\nCamera Tele 12MP, 120 mm, khẩu độ ƒ/2.8",
      "Camera trước": "Camera 12MP, khẩu độ ƒ/1.9",
      "Chipset": "Apple A17 Pro 6 nhân",
      "Dung lượng RAM": "8 GB",
      "Bộ nhớ trong": "256 GB",
      "Pin": "4,422 mAh\nSạc nhanh 20W\nMagSafe 15W",
      "Trọng lượng": "221 g",
      "Chất liệu": "Khung Titanium\nMặt kính Ceramic Shield"
    })
  },
  {
    name: "iPhone 15 Plus 128GB | Chính hãng VN/A",
    price: 22490000,
    description: "Màn hình OLED 6.7 inch rộng rãi với Dynamic Island thay thế tai thỏ truyền thống vô cùng thời thượng. Pin dung lượng cực lớn đem lại thời gian sử dụng liền mạch cả ngày dài thoải mái cho video và chơi game. Hệ thống camera kép 48MP cho chất lượng ảnh rực rỡ sắc nét hơn thế hệ trước. Sử dụng chip Apple A16 Bionic hiệu năng mượt mà và tiết kiệm điện tối ưu. Cổng sạc USB-C mới đồng bộ hoá linh hoạt với hệ sinh thái thiết bị.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-15-plus_1__1.png",
    brand_id: 1, category_id: 1, voucher_id: null
  },
  {
    name: "MacBook Pro 14 inch M3 Pro 2023 (18GB/512GB)",
    price: 49990000,
    description: "MacBook Pro 14 M3 Pro mang ngôn ngữ thiết kế đẳng cấp nhôm nguyên khối. Trái tim Apple M3 Pro 11-core CPU và 14-core GPU cùng băng thông lớn cho khả năng render 4K/8K ấn tượng. Màn hình Liquid Retina XDR với dải màu rộng đem lại hình ảnh tuyệt mỹ, rực rỡ với độ tương phản cực sâu. Thời lượng pin đáng nể đạt đến 18 tiếng liên tục, quạt tản nhiệt thông minh tự động điều chỉnh gần như vô thanh khi hoạt động.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/a/macbook-pro-14-inch-m3-pro_1.png",
    brand_id: 1, category_id: 2, voucher_id: null
  },
  {
    name: "iPad Pro 11 inch M4 256GB Wifi | Chính hãng Apple",
    price: 28990000,
    description: "Siêu mỏng chỉ 5.3mm và cực nhẹ. Màn hình Ultra Retina XDR thế hệ mới với công nghệ Tandem OLED kép độc nhất tạo ra độ sáng chói lọi chưa từng có. Sức mạnh đến từ vi xử lý Apple M4 tích hợp NPU đắc lực xử lý các tác vụ AI cực nhanh trên máy học. Tương thích hoàn hảo với Apple Pencil Pro trang bị cảm biến bóp. Một cỗ máy lý tưởng thay thế laptop cho nhà sáng tạo nội dung.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/ipad-pro-m4-11-inch-wifi_1.png",
    brand_id: 1, category_id: 6, voucher_id: null
  },
  {
    name: "Đồng hồ Apple Watch Series 9 45mm GPS",
    price: 10490000,
    description: "Bộ xử lý S9 SiP mang lại sức mạnh tính toán vượt trội, hỗ trợ cử chỉ Chạm hai lần (Double Tap) thao tác rảnh tay ma thuật. Màn hình sáng gấp đôi Series 8 (2000 nits) hiển thị rõ dù dưới trời nắng gắt. Tích hợp sạc nhanh, tính năng phát hiện va chạm và đo nồng độ oxy trong máu chuẩn xác sức khoẻ của bạn mỗi ngày.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/p/apple-watch-series-9-45mm_1.jpg",
    brand_id: 1, category_id: 7, voucher_id: null
  },

  // SAMSUNG (Brand 2)
  {
    name: "Samsung Galaxy S24 Ultra 5G 12GB 256GB",
    price: 33990000,
    description: "Quyền năng Galaxy AI: Khoanh vùng search thông minh đỉnh cao, phiên dịch cuộc gọi trực tiếp, và tóm tắt ghi chú bằng văn bản giọng nói. Khung viền Titanium chuẩn quân sự, màn hình phẳng 6.8 inch Dynamic AMOLED 2X không bóng mờ, được bảo vệ bởi kính Gorilla Armor chống lóa cực xuất sắc. Vi xử lý Snapdragon 8 Gen 3 for Galaxy, tản nhiệt buồng hơi lớn hơn 1.9 lần. Camera 200MP với khả năng zoom quang 5x bắt trọn bầu trời đêm.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/s/ss-s24-ultra-xam-222.png",
    brand_id: 2, category_id: 1, voucher_id: 1
  },
  {
    name: "Samsung Galaxy Z Fold5 5G 256GB",
    price: 30990000,
    description: "Cơ chế bản lề Flex hoàn toàn mới giúp màn hình gập không kẽ hở và nếp gấp mờ đi 40%. Cầm cực kì ôm tay với trọng lượng giảm chỉ còn 253g. Kéo mở màn hình lớn 7.6 inch cực đã để làm việc đa nhiệm như PC với thanh Taskbar linh hoạt. Trang bị chip xử lý cực mạnh Snapdragon 8 Gen 2 tối ưu hoá thời lượng sử dụng.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/z/f/z-fold-5-xanh_2__1.jpg",
    brand_id: 2, category_id: 1, voucher_id: null
  },
  {
    name: "Samsung Galaxy Tab S9 FE Plus WiFi 128GB",
    price: 10990000,
    description: "Chiếc máy tính bảng phân khúc cận cao cấp thiết kế cao cấp nhôm nguyên khối. Màn hình rộng 12.4 inch viền siêu mỏng chuẩn 90Hz bảo vệ mắt tối đa. Chiếc tablet tầm trung trang bị khả năng kháng nước kháng bụi chuẩn IP68 hiếm hoi. Tặng kèm S Pen nam châm gắn tự động, độ trễ cực thấp cho cảm giác viết như giấy. Hệ thống loa kép AKG Dolby Atmos mang lại chất lượng phim ảnh bùng nổ.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/g/a/galaxy-tab-s9-fe-plus_1.jpg",
    brand_id: 2, category_id: 6, voucher_id: null
  },
  {
    name: "Tai nghe Bluetooth không dây Samsung Galaxy Buds2 Pro",
    price: 3190000,
    description: "Thiết kế nhỏ gọn vừa vặn công thái học êm ái khi đeo thời gian lâu. Chống ồn chủ động ANC siêu hạng với 3 micro SNR cao giúp triệt tiêu tiếng gió và tiếng ồn phố thị. Hỗ trợ âm thanh độ phân giải cao 24-bit Hi-Fi và chế độ âm thanh vòm 360 độ hoàn hảo. Chống nước cao cấp IPX7.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-buds-2-pro_1_2.jpg",
    brand_id: 2, category_id: 5, voucher_id: null,
    specs: JSON.stringify({
      "Kích thước": "Tai nghe: 18.1 x 19.8 x 33.2mm\nHộp sạc: 58.9 x 48.7 x 24.4mm",
      "Trọng lượng": "Tai nghe: 5.4g\nHộp sạc: 46.5g",
      "Công nghệ âm thanh": "Chống ồn chủ động ANC\nÂm thanh Hi-Fi 24 bit\nÂm thanh vòm 360\nÂm thanh xung quanh\nHệ thống âm thanh kép\nHệ thống loa 2 chiều",
      "Micro": "Có\n6 micro",
      "Thời lượng sử dụng pin": "Tai nghe: 7 giờ (Tắt ANC) / 6 giờ (Bật ANC)\nHộp sạc: 30 giờ (Tắt ANC) / 26 giờ (Bật ANC)",
      "Phương thức điều khiển": "Cảm ứng chạm\nNhấn thanh bar",
      "Tính năng khác": "Tự động chuyển đổi kết nối giữa các thiết bị Galaxy\nPhiên dịch viên hỗ trợ nghe bản dịch trực tiếp\nTự động tinh chỉnh ANC\nThanh ánh sáng Blade Lights",
      "Hãng sản xuất": "Samsung Chính hãng"
    })
  },

  // XIAOMI (Brand 3)
  {
    name: "Xiaomi 14 Ultra 5G 16GB 512GB",
    price: 29990000,
    description: "Sự kết hợp hoàn mỹ di động và máy ảnh kĩ thuật số cùng Leica. Mảng 4 camera Summilux với khẩu độ tinh chỉnh vô cấp f/1.63 - f/4.0 giúp chụp xóa phông quang học chuyên nghiệp như máy ảnh DSLR, cảm biến lớn hút sáng ấn tượng. Cấu hình đỉnh cao Snapdragon 8 Gen 3 cùng RAM 16GB bất khả chiến bại. Viên pin 5000mAh hỗ trợ hệ thống sạc nhanh có dây 90W và sạc siêu tốc không dây 80W lấp đầy trong chớp mắt.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-14-ultra-den-1_1.png",
    brand_id: 3, category_id: 1, voucher_id: 2
  },
  {
    name: "Xiaomi Redmi Note 13 Pro 5G 8GB 256GB",
    price: 8990000,
    description: "Vị vua tuyệt đối của phân khúc tầm trung năm nay. Màn hình CrystalRes AMOLED 1.5K 120Hz siêu viền mỏng ấn tượng. Camera thông số khủng 200MP chống rung quang học OIS xịn xò với khả năng zoom thu phóng in-sensor 4x không mất chi tiết ảnh. Vi xử lý Snapdragon 7s Gen 2 kiến trúc 4nm làm mát máy cả ngày dài.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/x/i/xiaomi-redmi-note-13-pro-1_2_1.jpg",
    brand_id: 3, category_id: 1, voucher_id: null
  },

  // OPPO (Brand 4)
  {
    name: "OPPO Find N3 Fold 5G 16GB 512GB",
    price: 41990000,
    description: "Đại diện đột phá của điện thoại màn hình gập cao cấp từ OPPO với mặt lưng da êm ái sang trọng. Nếp gấp màn hình gần như tàng hình, bản lề bền chặt đạt chuẩn 1 triệu lần gập mở. Khắc phục điểm yếu camera của máy gập bằng cảm biến xếp chồng Pixel cho cụm 3 camera đỉnh cao hợp tác Hasselblad thách thức mọi điều kiện ánh sáng. Hệ thống loa Spatial Audio bùng nổ xung quanh.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo-find-n3_1_1.png",
    brand_id: 4, category_id: 1, voucher_id: null
  },
  {
    name: "OPPO Reno11 F 5G 8GB 256GB",
    price: 8590000,
    description: "Sở hữu kiểu dáng mỏng nhẹ tựa lông hồng thân thiện khi cầm một tay, mặt lưng hiệu ứng họa tiết vân đá 3D nam tính và nam châm thu hút sự chú ý. Tích hợp sạc điện siêu tốc SuperVOOC 67W làm đầy 100% dung lượng pin trong vòng chưa tới 48 phút. Camera chân dung 64MP tự động nhận diện và tái tạo góc nét cho khuôn mặt rực rỡ đặc trưng của OPPO chụp là đăng ngay không cần chỉnh.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/o/p/oppo-reno11-f_1_1.jpg",
    brand_id: 4, category_id: 1, voucher_id: null
  },

  // VIVO (Brand 5)
  {
    name: "Vivo V30 5G 12GB 512GB",
    price: 13990000,
    description: "Đỉnh cao chụp đêm và chân dung. Vòng sáng Aura Light thế hệ mới tự động nhận diện và thay đổi tông màu ấm/lạnh tuỳ theo môi trường xung quanh đem lại bộ ảnh nghệ thuật hoàn hảo. Thân máy siêu mỏng ấn tượng chỉ 7.45mm nhưng trang bị cỗ máy dung lượng 5000mAh quá khủng. Thiết kế cong cạnh giọt nước tràn viền tinh tế.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/v/i/vivo-v30_1.png",
    brand_id: 5, category_id: 1, voucher_id: null
  },

  // ASUS (Brand 10)
  {
    name: "Laptop ASUS ROG Zephyrus G14 (2024)",
    price: 54990000,
    description: "Sự thay đổi ngoạn mục. Một cực phẩm CNC nguyên khối bằng nhôm tinh tế không kém gì Macbook. Là mẫu laptop chơi game cấu hình cao siêu gọn nhẹ nhất (1.5kg). Nâng tầm trải nghiệm thị giác với màn hình OLED 3K 120Hz siêu rực rỡ sắc chuẩn PANTONE. Khối máy ẩn chứa AMD Ryzen 9 thế hệ 8000 Series đỉnh cao và NVIDIA RTX 4060 thoả sức gaming, đồ họa 3D cùng cụm loa trầm 4 củ siêu to.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/s/asus-rog-zephyrus-g14-oled-2024.jpg",
    brand_id: 10, category_id: 2, voucher_id: null
  },
  {
    name: "Laptop ASUS TUF Gaming F15 FX507ZC4",
    price: 19990000,
    description: "Một sự lựa chọn chuẩn phong cách lính ngự lâm quân sự e-sports đáp ứng tiêu chuẩn độ bền quân đội Mỹ. Khung vỏ nhựa nhưng cực cứng cáp để chống va đập. Sử dụng bộ não Intel Core i5-12500H kết hợp card rời RTX 3050 4GB đổ bóng mọi chi tiết chơi mượt mà LOL, FO4, Valorant. Màn hình tốc độ cực nhanh 144Hz tạo lợi thế không nhỏ trong các màn giao tranh.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/l/a/laptop-asus-tuf-gaming-f15-fx507zc4-hn095w_1_2.png",
    brand_id: 10, category_id: 2, voucher_id: null
  },

  // DELL (Brand 11)
  {
    name: "Laptop Dell XPS 13 Plus 9320 (Intel Core i7)",
    price: 45990000,
    description: "Mang hơi thở của tương lai. Dell XPS 13 Plus gây chấn động với dải phím chức năng cảm ứng Touch Bar dạng tĩnh, Touchpad vô hình ẩn mạch dải tì tay bằng kính haptic phản hồi cực chuẩn. Viền màn hình InfinityEdge mỏng như sợi tơ ở cả 4 cạnh chuẩn OLED. Trang bị vi xử lý Intel Core i7 cho hiệu năng vượt rào đối với doanh nhân và lập trình viên chuyên nghiệp.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/e/6/e6_5.jpg",
    brand_id: 11, category_id: 2, voucher_id: null
  },

  // LENOVO (Brand 12)
  {
    name: "Laptop Lenovo Legion Pro 5 16IRX9",
    price: 39990000,
    description: "Cỗ xe tăng thế hệ mới thống trị dòng laptop Gaming eSports của Lenovo. Thiết kế siêu ngầu làm tối giản bề lõm hầm hố, giữ sự liền lạc ở cụm tản nhiệt đuôi máy. Core i7-14700HX hạng nặng cùng RTX 4070 8GB VRAM chạy TGP max ping lướt gió với Legion Coldfront 5.0. Màn 2.5K tần số 240Hz, sRGB chuẩn màu thiết kế đồ hoạ bao đẹp mắt.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/1/_/1_254_3.png",
    brand_id: 12, category_id: 2, voucher_id: null
  },
  {
    name: "Laptop Lenovo IdeaPad Slim 5 Light 14ABR8",
    price: 15490000,
    description: "Thiết kế mộc mạc thanh lịch cho sinh viên và dân văn phòng. Trọng lượng khiêm tốn siêu xịn chỉ dưới 1.2kg di chuyển không biết mỏi. Bàn phím Lenovo truyền thống hành trình phím nảy tốt và chip AMD Ryzen 5 tản nhiệt hiệu quả cao làm tăng thời lượng pin xuyên suốt thứ Hai đến thứ Sáu đi làm. Mở khóa một chạm bảo mật. Tráng lớp chống loá ánh sáng xanh.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/l/e/lenovo-ideapad-5-1_1.jpg",
    brand_id: 12, category_id: 2, voucher_id: null
  },

  // HP (Brand 13)
  {
    name: "Laptop HP Envy x360 14 (Core Ultra)",
    price: 25490000,
    description: "Chiếc máy tính xách tay đa tư thế dạng xoay gập 360 độ bản lề vững chắc. Bạn có thể sử dụng HP Envy như một máy tính bảng màn hình lớn tiện dụng. Bản lề xoay mượt mà với cảm ứng độ nhạy cao. Trang bị thế hệ xử lý AI PC Intel Core Ultra với chip đồ họa Intel Arc Graphics cùng NPU xử lý trí tuệ nhân tạo tân tiến của Microsoft.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/h/p/hp_envy_x360.jpg",
    brand_id: 13, category_id: 2, voucher_id: null
  },

  // MSI (Brand 14)
  {
    name: "Laptop MSI Titan 18 HX A14VIG",
    price: 135990000,
    description: "Chiếc Titan uy lực thực sự không dành cho đại chúng - sở hữu mức giá bằng một chiếc ô tô cỡ nhỏ! Kiệt tác độc bản trang bị Touchpad cơ học phát sáng RGB vô cực liền mạch bao trùm dải đèn LED RGB tuỳ chỉnh. Trái tim rồng Core i9-14900HX hỗ trợ OverClock ép xung, kết phó với quái vật RTX 4090 16GB, và dung lượng khủng RAM 128GB. Kích thước 18-inch MiniLED độ phân giải 4K 120Hz.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/m/s/msi-titan-18-hx-a14vig_1.png",
    brand_id: 14, category_id: 2, voucher_id: 2
  },

  // GOPRO (Brand 15)
  {
    name: "Camera Hành Động GoPro Hero 12 Black",
    price: 9490000,
    description: "Máy quay hành động thể thao chuyên nghiệp đỉnh nhất thế giới. GoPro Hero 12 tăng cường thêm khả năng thu âm tai nghe chuẩn Bluetooth tiện dụng thay thế mic rời đắt đỏ. Khả năng ổn định mượt mà Hypersmooth 6.0 loại bỏ độ rung xóc khắc nghiệt. Thời lượng pin trâu gấp 2 lần máy cũ. Hỗ trợ quay góc cực đại chân dung chia sẻ thẳng Tiktok 4K.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/g/o/gopro_12.jpg",
    brand_id: 15, category_id: 3, voucher_id: null
  },

  // DJI (Brand 17)
  {
    name: "Flycam DJI Mini 4 Pro",
    price: 19990000,
    description: "Siêu phẩm máy bay không người lái nhỏ gọn không cần khai báo cấp phép (<249g). Nâng cấp khổng lồ với cảm biến tránh chướng ngại vật Omnidirectional đa hướng 360 độ giúp máy tự động lách né cây cối an toàn 100%. Quay video HDR 4K/60fps siêu sống động. Đường truyền O4 nâng tầm bay cao và xa tới 20km không mất kết nối.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/j/dji-mini-4-pro-3.jpg",
    brand_id: 17, category_id: 3, voucher_id: null
  },
  {
    name: "Camera hành động DJI Osmo Action 4",
    price: 8990000,
    description: "Kẻ thách thức ông vua GoPro bằng sức mạnh quay thiếu sáng không ngờ tới nhờ cảm biến CMOS 1/1.3 inch cỡ đại. Khẩu độ f/2.8 cho phép giữ độ chi tiết cao mà không bị mốc bể điểm ảnh khi vào hang động. Chống rung RockSteady 3.0 mượt mà như gimbal chạy bộ ngoài đường. Pin có chức năng sạc lanh 18 phút lên 80% đầy. Lặn nước sâu 18 mét.",
    image: "https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/a/c/action-4_.png",
    brand_id: 17, category_id: 3, voucher_id: null
  }
];

async function seed() {
  const connection = await mysql.createConnection({
    host: "127.0.0.1", user: "root", password: "", database: "hkl_store",
  });
  
  await connection.query("SET FOREIGN_KEY_CHECKS = 0;");
  await connection.query("TRUNCATE TABLE product;");
  
  for (const p of products) {
    await connection.query(
      "INSERT INTO product (name, price, description, image, brand_id, category_id, voucher_id, specs) VALUES (?,?,?,?,?,?,?,?)",
      [p.name, p.price, p.description, p.image, p.brand_id, p.category_id, p.voucher_id, p.specs || null]
    );
  }

  await connection.query("SET FOREIGN_KEY_CHECKS = 1;");
  console.log("Seeding hoàn tất!");
  connection.end();
}

seed().catch(err => {
  console.error("Lỗi:", err);
  process.exit(1);
});
