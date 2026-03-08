Tôi đang điều tra các công nghệ để làm 1 trang web view booking tích hợp vào app Town Collect đã có sẵn
Chức năng của web Cho 4 Role sử dung

- Khách hàng, Từ App  Town Collect sau khi chọn tỉnh, nó sẽ chuyển sang webview để chuyển sang màn hình chọn của hàng (màn hình cửa hàng là bên webview mình sẽ làm)
- Màn hình quản lý dành cho cửa hàng cái này thì không từ app qua（Web(): mỗi cửa hàng sẽ có trang quản lí riêng của họ
sơ bộ thì có các chức năng sau:
Đăng nhập
Quản lý sản phẩm
Quản lý booking
quản lý khách hàng
Quản lý đánh giá
Quản lý chỗ ngồi
Quản lý phòng khám
Master
Nhân viên
Cài đặt cửa hàng
- Màn hình quản lí cho đại lí











đây là tài liệu api coppy từ excel:

API name		Giá trị request khi redirect của redirect.aspx					
URL		Master system URL > BUTTON_REDIRECT					
Redirect đến		Master cửa hàng > URL					
Mô tả							
							
							
Request parameter [GET] : Mã hòa bằng Hyper mã hóa , redirect bằng get=XXXX							
No	Tên		Tên field	Require	Type	Giá trị thiết lập	Ghi chú
1	get		get	○	TEXT	Ký tự được mã hóa Hyper	
							
							
							
Những mục thực hiện mã hóa Hyper: Sau khi chuyển các mục dưới đây thành văn bản JSON sẽ tiến hành mã hóa bằng Hyper.							
No	Tên		Tên field	Require	Type	Giá trị thiết lập	Ghi chú
1	"セキュリティコード
Security code"		security_code	○	TEXT	457266626b496c5f6a3e493f	
2	"企業ID
ID doanh nghiệp"		corp_id	○	TEXT	"会員カードデータ > 企業ID
Data member card > ID doanh nghiệp"	
3	"店舗ID
ID cửa hàng"		shop_id	○	TEXT	"会員カードデータ > 店舗ID
Data member card > ID cửa hàng"	
4	"VW会員ID
ID hội viên VW"		vwid	○	TEXT	"会員カードデータ > VW会員ID
Data member card > ID hội viên VW"	
5	"会員カードID
ID member card"		card_kaiin_id	○	TEXT	"会員カードデータ > 会員カードID
Data member card > ID member card"	
6	"メールアドレス
E-mail"		mailaddress	○	TEXT	"会員マスタ　> ログインID
Master member > ID login"	
7	"姓
Họ"		sei	○	TEXT	"会員マスタ　> 姓
Master member > Họ"	
8	"名
Tên"		mei	○	TEXT	"会員マスタ　> 名
Master member > Tên"	
9	"会員番号
Số member"		kikan_kaiin_id	○	TEXT	"会員カードデータ > 会員番号
Data member card > Số member"	"基幹システム側の会員番号
Số member của phía core system"
10	"会員ランクID
ID member rank"		rank_id	○	TEXT	"カードマスタ > 会員ランクID
Master card > ID member rank"	
11	"グループID
ID group"		group_id	○	TEXT	"会員カードデータ > グループID
Data member card > ID Group"	
12	"相手先管理ID
ID quản lý đối tác"		kikan_group_id	○	TEXT	"グループマスタ > 相手先管理ID
Master group > ID quản lý đối tác"	
13	"カードID
ID card"		card_id	○	TEXT	"会員カードデータ > カードID
Data member card > ID card"	
14	"ボタンID
ID button"		button_id	○	TEXT	"店舗ページメニューマスタ  > ボタンID or 管理ID
Master menu màn hình cửa hàng > ID button or ID quản lý  "	
15	"SN企業ID
ID doanh nghiệp SN"		sn_corp_id	○	TEXT	"連携POS利用店舗マスタ > SN企業ID 
Master cửa hàng sử dụng liên kết POS > ID doanh nghiệp SN"	"連携無しの場合""0""
Trường hợp không có liên kết thì là ""0"""
16	"SN店舗ID
ID cửa hàng SN"		sn_shop_id	○	TEXT	"連携POS利用店舗マスタ > SN店舗ID 
Master cửa hàng sử dụng liên kết POS > ID cửa hàng SN"	"連携無しの場合""0""
Trường hợp không có liên kết thì là ""0"""
17	"SN会員ID
ID member SN"		sn_kaiin_id	○	TEXT	"会員カードデータ > POS会員ID 
Data member card > ID member POS"	"連携無しの場合""0""
Trường hợp không có liên kết thì là ""0"""
18	"会員BC
Member BC"		bc	○	TEXT	"会員カードデータ > 会員番号
Data member card > Số member"	
19	"VCA担当者ID
ID người phụ trách VCA"		vca_staff_id	○	TEXT	"会員カードデータ > 担当者ID
Data member card > ID người phụ trách"	"連携無しの場合""0""
Trường hợp không có liên kết thì là ""0"""
20	"オプションID1
ID Option 1 "		option_id1	○	TEXT	"連携システムマスタ > オプションID1(新規)
Master hệ thống liên kết > ID Option 1 (Mới)"	
21	"オプションID2
ID Option 2"		option_id2	○	TEXT	"連携システムマスタ > オプションID2(新規)
Master hệ thống liên kết > ID Option 2 (Mới)"	
22	"オプションID3
ID Option 3"		option_id3	○	TEXT	"連携システムマスタ > オプションID3(新規)
Master hệ thống liên kết > ID Option 3 (Mới)"	
23							
24							
25							
							
Response							
Tự động login và mở hệ thống tương ứng							


