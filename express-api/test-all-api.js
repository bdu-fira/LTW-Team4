const BASE_URL = 'http://localhost:3000/api';

async function runTests() {
    console.log('🚀 ĐANG BẮT ĐẦU KIỂM THỬ TOÀN BỘ API...\n');
    let token = '';
    const testUser = {
        username: 'test_auto_' + Date.now(),
        email: `test${Date.now()}@example.com`,
        password: 'password123',
        phone: '0123456789'
    };

    const results = [];

    async function test(name, path, method = 'GET', body = null, useAuth = false) {
        try {
            const headers = { 'Content-Type': 'application/json' };
            if (useAuth && token) headers['Authorization'] = `Bearer ${token}`;

            const options = { method, headers };
            if (body) options.body = JSON.stringify(body);

            const start = Date.now();
            const response = await fetch(`${BASE_URL}${path}`, options);
            const duration = Date.now() - start;
            
            const data = await response.json().catch(() => ({}));

            if (response.ok) {
                console.log(`✅ [${duration}ms] ${name}: THÀNH CÔNG`);
                // Nếu muốn xem chi tiết thành công thì uncomment dòng dưới
                // console.log('   Data:', JSON.stringify(data).substring(0, 100) + '...');
                results.push({ name, status: 'PASS', duration });
                return data;
            } else {
                console.log(`❌ [${duration}ms] ${name}: THẤT BẠI (${response.status})`);
                console.log(`   👉 CHI TIẾT LỖI:`, data);
                results.push({ name, status: 'FAIL', code: response.status, msg: data.message });
                return null;
            }
        } catch (error) {
            console.log(`💥 ${name}: LỖI KẾT NỐI - ${error.message}`);
            results.push({ name, status: 'ERROR', msg: error.message });
            return null;
        }
    }

    // --- BẮT ĐẦU CHUỖI KIỂM THỬ ---

    // 1. Auth
    await test('1. Đăng ký tài khoản', '/auth/register', 'POST', testUser);
    const loginData = await test('2. Đăng nhập', '/auth/login', 'POST', {
        email: testUser.email,
        password: testUser.password
    });

    if (loginData && loginData.token) {
        token = loginData.token;
        console.log('🔑 Đã lấy được Token, tiếp tục test các API cần quyền đăng nhập...');
    }

    // 2. User/Auth (Cần Auth)
    // SỬA LẠI: Profile nằm ở /auth/profile
    await test('3. Lấy thông tin Profile', '/auth/profile', 'GET', null, true);
    
    await test('4. Đổi mật khẩu', '/users/change-password', 'PUT', {
        currentPassword: testUser.password,
        newPassword: 'newpassword123'
    }, true);

    // 3. Admin (Cần Auth)
    await test('5. Lấy danh sách Users (Admin - Sẽ bị 403 nếu không phải admin)', '/users', 'GET', null, true);

    // 4. Public API
    await test('6. Lấy danh sách sản phẩm', '/products');
    await test('7. Lấy danh mục', '/category');
    await test('8. Dữ liệu trang chủ', '/home');
    await test('9. Danh sách Voucher', '/vouchers');
    
    // SỬA LẠI: Kiểm tra endpoint Flash Sale (thường là /flash-sale hoặc /flash-sale/current)
    await test('10. Flash Sale', '/flash-sale');

    // --- TỔNG KẾT ---
    console.log('\n--------------------------------------');
    console.log('📊 TỔNG KẾT KIỂM THỬ:');
    const successCount = results.filter(r => r.status === 'PASS').length;
    console.log(`- Thành công: ${successCount}/${results.length}`);
    console.log(`- Thất bại: ${results.length - successCount}`);
    console.log('--------------------------------------\n');
}

runTests();
