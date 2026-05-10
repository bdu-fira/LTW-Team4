import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const POLICIES: Record<string, { title: string; content: React.ReactNode }> = {
  '/privacy': {
    title: 'Chính sách bảo mật',
    content: (
      <>
        <h3>1. Mục đích thu thập thông tin cá nhân</h3>
        <p>HKL Store thu thập thông tin của khách hàng (Tên, SĐT, Email, Địa chỉ) để hỗ trợ quá trình mua hàng, giao nhận, bảo hành và gửi các thông tin khuyến mãi nếu khách hàng đồng ý.</p>
        <h3>2. Phạm vi sử dụng thông tin</h3>
        <p>Thông tin cá nhân chỉ được sử dụng nội bộ để nâng cao chất lượng dịch vụ. Chúng tôi cam kết KHÔNG chia sẻ, bán hoặc trao đổi thông tin khách hàng cho bên thứ ba vì mục đích thương mại.</p>
        <h3>3. Thời gian lưu trữ</h3>
        <p>Dữ liệu khách hàng sẽ được lưu trữ cho đến khi có yêu cầu hủy bỏ hoặc khách hàng tự đăng nhập để thực hiện hủy bỏ. Trong mọi trường hợp thông tin sẽ được bảo mật trên máy chủ của HKL Store.</p>
      </>
    )
  },
  '/return-policy': {
    title: 'Chính sách đổi trả',
    content: (
      <>
        <h3>1. Điều kiện đổi trả</h3>
        <p>Sản phẩm bị lỗi kỹ thuật do nhà sản xuất. Thời gian đổi trả trong vòng 30 ngày kể từ ngày mua hàng. Sản phẩm phải còn nguyên vẹn, đầy đủ phụ kiện, hộp và quà tặng kèm (nếu có).</p>
        <h3>2. Trường hợp không được đổi trả</h3>
        <p>Sản phẩm bị hư hỏng do lỗi người dùng (rơi vỡ, vào nước, chập cháy...). Các sản phẩm đã hết hạn bảo hành hoặc mất tem bảo hành.</p>
      </>
    )
  },
  '/shipping-policy': {
    title: 'Chính sách vận chuyển',
    content: (
      <>
        <h3>1. Thời gian giao hàng</h3>
        <p>TP.HCM: Giao nhanh trong vòng 2H. Các tỉnh thành khác: Giao hàng từ 2-4 ngày làm việc tùy khu vực.</p>
        <h3>2. Phí vận chuyển</h3>
        <p>Miễn phí giao hàng toàn quốc cho mọi đơn hàng từ 1.000.000đ trở lên. Các đơn hàng dưới 1.000.000đ áp dụng phí giao hàng tiêu chuẩn 30.000đ.</p>
      </>
    )
  },
  '/installment-policy': {
    title: 'Chính sách trả góp',
    content: (
      <>
        <h3>1. Trả góp qua thẻ tín dụng</h3>
        <p>Hỗ trợ trả góp 0% lãi suất qua thẻ tín dụng của hơn 20 ngân hàng lớn (Sacombank, Techcombank, VPBank...). Kỳ hạn linh hoạt 3, 6, 9, 12 tháng.</p>
        <h3>2. Trả góp qua công ty tài chính</h3>
        <p>Thủ tục đơn giản chỉ cần CMND/CCCD. Duyệt hồ sơ nhanh chóng trong 15 phút. Khách hàng trả trước từ 30% giá trị sản phẩm.</p>
      </>
    )
  },
  '/shopping-guide': {
    title: 'Hướng dẫn mua hàng online',
    content: (
      <>
        <h3>1. Tìm kiếm sản phẩm</h3>
        <p>Sử dụng thanh tìm kiếm hoặc duyệt qua danh mục sản phẩm để tìm mặt hàng bạn muốn mua.</p>
        <h3>2. Đặt hàng và Thanh toán</h3>
        <p>Thêm sản phẩm vào giỏ hàng, điền thông tin giao hàng và chọn phương thức thanh toán phù hợp (COD, chuyển khoản, thẻ ATM/Visa/MasterCard, Ví điện tử).</p>
      </>
    )
  },
  '/payment-guide': {
    title: 'Hướng dẫn thanh toán',
    content: (
      <>
        <h3>1. Thanh toán khi nhận hàng (COD)</h3>
        <p>Quý khách sẽ thanh toán bằng tiền mặt hoặc chuyển khoản trực tiếp cho nhân viên giao hàng sau khi nhận và kiểm tra sản phẩm.</p>
        <h3>2. Thanh toán trực tuyến</h3>
        <p>HKL Store hỗ trợ thanh toán an toàn, nhanh chóng qua cổng thanh toán VNPay, Momo, ZaloPay và thẻ tín dụng/ghi nợ quốc tế.</p>
      </>
    )
  }
};

export default function PolicyPage() {
  const location = useLocation();
  const policy = POLICIES[location.pathname] || { title: 'Thông tin', content: <p>Nội dung đang được cập nhật.</p> };

  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', padding: '60px 20px' }}>
      <div className="container" style={{ maxWidth: 800 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 30, color: '#d70018', borderBottom: '2px solid var(--border)', paddingBottom: 16 }}>
          {policy.title}
        </h1>
        <div className="policy-content" style={{ lineHeight: 1.8, fontSize: 16, color: 'var(--text2)' }}>
          <style>{`
            .policy-content h3 { font-size: 20px; font-weight: 700; color: var(--text); margin: 32px 0 16px; }
            .policy-content p { margin-bottom: 16px; }
          `}</style>
          {policy.content}
        </div>
      </div>
    </div>
  );
}
