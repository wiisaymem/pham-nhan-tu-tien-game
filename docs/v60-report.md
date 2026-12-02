# Vân Du Ký v60 — 02/12/2026

## Phạm vi đã dựng
- Pixel scenery: map 0 Làng Thanh Vân, map 1 Bìa Rừng. IDs 2–30 giữ renderer cũ, còn vector/mixed; chưa coi là đồng bộ hoàn chỉnh. Chọn chất lượng mẫu và hai map đầu thay vì phủ 31 map vội.
- Giữ vị trí NPC, spawn, cổng, collision, dữ liệu quái và nhiệm vụ. Không sửa character-sprites hoặc assets/vfx.
- Nhà mái ngói bậc, tường sáng, cửa lưới; nền cỏ/đường đất/đá, cụm cây/hoa/đá, giếng/bàn/đèn/lan can để làng bớt trống. Nước chỉ là hậu cảnh, không thêm vật cản. Sprite canvas nhỏ được cache, phóng nguyên 2x, nearest-neighbor.

## Bậc nền
world[map].platforms là nguồn khai báo {id,x1,x2,y}. V60.ledgeMaps opt-in hiện chỉ map0: gravity900, jumpSpeed440, maxStep1/120, oneWay. Khi đi lên xuyên mặt dưới; khi rơi, quét đoạn chân qua mặt bậc rồi đứng; rời mép thì rơi. Kiểm tiếp xúc thực thay vì floor cũ để nhảy. Không thay vật lý map khác.

## Dẫn đường
Tự đi từ0.1; công tắc Hệ auto vẫn được tôn trọng. Auto train giữ qi>4. Chọn luồng hai bước rõ: Nhận nhiệm vụ → Đến mục tiêu; không tự nhận tiếp. Tắt hệ auto chỉ hướng và báo Cài đặt → Điều khiển & Hỗ trợ. Mũi tên pixel42x42 có viền tối/vàng và pulse nhẹ. Input tay, đổi map, trọng thương, blur/hidden dừng; không tự băng map. Build60 giữ nhãn v60, chặn legacy script đổi nhãn55/58/59.

## Tài nguyên và giấy phép
Tất cả sáu bộ trong yêu cầu đã có ở commit3627a8f; không upload trùng, không tải/bung ZIP.
- Dùng lại assets/props/Tilesheet - WOODS.png: karsiori, CC0; https://karsiori.itch.io/woods-tileset-and-background .
- Nhà/cây/vật dụng/NPC pixel mới: vẽ bằng code trong pixel-v60.js, không sao chép asset nguồn.
- TX Ground/TX Village Props có sẵn: Cainos cấm tái phân phối, không dùng mới/không upload. https://cainos.itch.io/pixel-art-platformer-village-props ; https://cainos.itch.io/pixel-art-top-down-basic . File cũ vẫn còn trong repo, cần xử lý giấy phép riêng; không khẳng định repo sạch license.
- bamboo_forest_objects: trang vừa ghi CC0 vừa hạn chế tái phân phối asset; không dùng mới. https://momongaa.itch.io/bamboo-forest-basic-tiles .
- four-seasons: cho dùng thương mại/sửa đổi, chưa xác minh quyền phân phối raw; không dùng mới. https://rottingpixels.itch.io/four-seasons-platformer-tileset-16x16free .
- VINES nguồn chính xác chưa xác minh, không dùng mới; cave/ui split không sửa. Không dùng Feudal Japan Village.

## Font
VT323 Regular, Peter Hull/VT323 Project Authors, SIL OFL1.1. Metadata Google Fonts có vietnamese/latin/latin-ext. Nguồn: https://github.com/google/fonts/tree/main/ofl/vt323 . Full OFL ở assets/fonts/OFL.txt. Font hiện tải từ Google Fonts raw; binaryTTF bị công cụ lưu file từ chối application/octet-stream nên CHƯA self-host TTF. Để hoàn tất: đưa VT323-Regular.ttf chính thức vào assets/fonts và đổi @font-face sang URL đó. Không đổi font bằng file giả. DFVN đã xóa khỏi nhánh hiện hành trong commit dọn riêng9c95d29efdae3b3cdbd8413ad0305370b41758ee; lịch sử Git vẫn giữ file cũ. Không còn tham chiếu DFVN/Pixelify trong index/progression mới.

## Kiểm runtime trước công bố
Fixture v59 tổng hợp, Store.save vô hiệu trong QA; không chỉnh save thật. JSON roundtrip giữ cấp/XP/đồ/kỹ năng/nhiệm vụ/linh thạch, keyvandu-phan1-v1. 0.1 nhận được, tự đi ngay guide=false ởqi0 (x260→190), tắt allow giữx260/guide=true và thông báo đúng, bật lại đi x210; train ởqi0false/qi5true. NPC và cổng enter0↔1 hoạt động, map1 còn30quái. Keydown/blur/hidden/map/trọng thương dừng. Jump từfloor999 lêny72, đỉnh105.729; rời bậcy48 rơi0. Font cmap có đủ ềữệỞĐăâêôơưÁấẦễỮựỳỵ; document.fonts tải thành công. Chưa thay thế thử nghiệm thiết bị mobile thật, chưa thử save thật chủ sở hữu.

## Sau v60
Hoàn tất pixel IDs2–30 và self-hostVT323 trước; sau đó mới lưới icon túi đồ, rồi thần thú cưỡi. Hai hệ sau chưa làm trong bản này.

## Kiểm chốt giao diện / cổng
Bản dựng47dc1e8e: viewport runtime390x844,844x390,1280x800 đều scrollWidth bằng viewport, không có nút HUD ra ngoài hoặc đè nhau theo bounding rect. Preview điện thoại: chạm Đến mục tiêu hoạt động, titlev60 ổn định; previewPC thấy map1/quái/sprite. Landscape kiểm bằng iframe runtime thực844x390 (preview iframe riêng không vẽ được, không coi là ảnh kiểm chứng). LỗiJS runtime[] ở map0/1. Cổng đi tay từx2625 sangmap1 thành công; tự đi từx260 dừngx2525 và báo Bấm sang map để tiếp tục, không tự băng. Map0 draw cache warm khoảng0.39–0.75ms trên môi trường headless, không phải benchmark điện thoại thật. Chưa kiểm save thật chủ sở hữu; chỉ fixturev59. TTF self-host vẫn thiếu do công cụ không giữ binaryfont.
