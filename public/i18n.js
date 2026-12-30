/* Runtime locale, presentation-only. Keep persisted IDs, content and currency unchanged. */
const LANG_KEY='nongky-locale';
let locale='vi';
try{if(localStorage.getItem(LANG_KEY)==='en')locale='en'}catch{}
const currentLocale=()=>locale==='en'?'en-GB':'vi-VN';
const dictionary=Object.fromEntries(`
Chẩn đoán|Diagnosis
Chẩn đoán sâu bệnh|Crop diagnosis
Kiểm tra thông qua ảnh và triệu chứng|Inspection using a photo and symptoms
Kỹ thuật canh tác và nông nghiệp thông minh|Cultivation techniques &amp; smart farming
Quản trị nền tảng|Platform administration
Chưa có địa chỉ|No address
Chưa có chủ hộ|No owner
Chưa có dữ liệu|No data
Nông hộ mẫu Hòa Thắng|Hoa Thang sample farm
Chưa có thiết bị. |No devices yet. 
Xin chào! Tôi là trợ lý minh họa Nông Ký. Tôi có thể giúp bạn xem lại nhật ký hoặc hướng dẫn các bước kiểm tra tình trạng cây. Phiên bản này chưa kết nối mô hình AI.|Hello! I am the Nông Ký demo assistant. I can help review your journal or suggest basic crop checks. No AI model is connected.
Bạn có thể hỏi về chi phí tháng này hoặc công việc còn lại. Để tư vấn chuyên sâu, cần kết nối dịch vụ AI ở phiên bản tiếp theo.|Ask about monthly expenses or remaining tasks. Advanced advice requires an AI service.
Bạn đã hoàn thành mọi công việc.|All tasks are complete.
Bạn có thể kiểm tra: lá già hay lá non bị vàng, mặt dưới lá có côn trùng hoặc đốm bệnh không, độ ẩm đất và khả năng thoát nước. Chụp ảnh lá và ghi lại tình trạng vào nhật ký. Hãy nhờ kỹ thuật viên nông nghiệp xác định nguyên nhân trước khi xử lý.|Check whether older or younger leaves are yellow, inspect leaf undersides for pests or spots, and check soil moisture and drainage. Take photos and record symptoms. Ask an agricultural technician to identify the cause before treatment.
Tháng này bạn ghi nhận:|This month's records:
Thu:|Income:
Chi:|Expenses:
Xin chào! Đang hỗ trợ|Hello! Supporting
Tôi chỉ đọc dữ liệu nông hộ đang chọn trong phiên bản demo.|I only read the selected farm data in this demo.
Tổng quan|Overview
Nhật ký|Journal
Nông trại|Farm
Tài chính|Finances
Thiết bị IoT|IoT devices
Nông hộ|Farm household
Trợ lý AI|AI assistant
Trợ lý|Assistant
Cài đặt|Settings
Thêm|More
Tri thức Nhà Nông|Farm Knowledge
Quản lý nông nghiệp|Farm management
QUẢN LÝ CANH TÁC|FARM MANAGEMENT
QUẢN TRỊ NỀN TẢNG|PLATFORM ADMINISTRATION
Quản trị mô phỏng|Demo administrator
Lưu trên thiết bị|Stored on device
Lưu trên máy|Stored locally
Quản lý dữ liệu|Manage data
Chuyển nông hộ|Switch farm
Ngoại tuyến|Offline
Hoạt động canh tác|Farm activities
Theo dõi mọi hoạt động canh tác|Track all farm activities
Ghi nhật ký|Log activity
Sửa nhật ký|Edit entry
Ghi hoạt động đầu tiên|Log your first activity
Ghi lại công việc chăm sóc, tưới nước hoặc thu hoạch hôm nay.|Log today's crop care, irrigation or harvest.
Bón phân|Fertilizing
Tưới nước|Irrigation
Cắt tỉa|Pruning
Sâu bệnh|Pests &amp; diseases
Chăm sóc|Crop care
Thu hoạch|Harvest
Nhân công|Labor
Bán nông sản|Crop sales
Khác|Other
Hoạt động|Activities
Chi phí|Expenses
Thu nhập|Income
Doanh thu|Revenue
Tổng hợp theo bộ lọc|Filtered totals
Tất cả ngày|All dates
Theo ngày|By date
Tất cả nhật ký|All entries
Tất cả hoạt động|All activity types
Tất cả lô|All plots
Tất cả|All
Tháng|Month
Tuần trước|Previous week
Tuần sau|Next week
Hôm nay|Today
Ngày đang xem|Selected date
Ngày thực hiện|Activity date
Ngày|Date
Tuần|Week
CN|Sun
T2|Mon
T3|Tue
T4|Wed
T5|Thu
T6|Fri
T7|Sat
Lọc loại hoạt động|Filter activity type
Tìm và lọc nhật ký|Search and filter journal
Tìm và lọc|Search and filter
Lọc|Filter
Tìm kiếm|Search
Tìm|Search
Phạm vi|Date range
Ghi chú, vật tư, người làm...|Notes, supplies, workers...
Từ khóa:|Keyword:
Đặt lại|Reset
Áp dụng|Apply
Xóa bộ lọc|Clear filters
Xóa lọc|Clear filters
Không có nhật ký phù hợp|No matching entries
Thử thay đổi bộ lọc hoặc kiểm tra ngày khác.|Change your filters or choose another date.
Chưa có hoạt động|No activities yet
Chưa có nhật ký.|No entries yet.
Chưa có nhật ký. Hãy ghi lại công việc đầu tiên.|No entries yet. Log your first activity.
Ghi chú|Notes
Loại hoạt động|Activity type
Thu / chi|Income / expense
Số tiền (VNĐ)|Amount (VND)
Thông tin công việc &amp; vật tư|Activity &amp; supplies
Vật tư / sản phẩm|Supplies / product
Người thực hiện|Worker
Tên người làm|Worker name
Số lượng|Quantity
Đơn vị|Unit
Chọn đơn vị|Select unit
Mô tả hoạt động chăm sóc...|Describe the activity...
NPK, nước, cà phê...|NPK, water, coffee...
Thêm ảnh|Add photo
Nhập giọng nói|Voice input
Xem hình ảnh|View photo
Xem ảnh|View photo
Ảnh nhật ký|Journal photo
Xóa ảnh|Remove photo
Lưu nhật ký|Save entry
Lưu|Save
Sửa|Edit
Xóa|Delete
Đóng|Close
Công việc|Tasks
Việc cần làm|To-do list
KẾ HOẠCH|PLAN
Thêm công việc|Add task
Hoàn thành|Complete
Xóa công việc|Delete task
Chưa có công việc.|No tasks yet.
NÔNG TRẠI ĐANG CHỌN|SELECTED FARM
Nông trại của bạn|Your farm
Nông trại của tôi|My farm
Xem lô canh tác|View plots
Nhật ký tháng|Monthly entries
Chi phí tháng|Monthly expenses
Doanh thu tháng|Monthly revenue
Hoạt động đã ghi|Logged activities
Thu chi đã ghi|Recorded transactions
Số tiền đã ghi|Recorded amount
Diện tích canh tác|Cultivated area
Diện tích (ha)|Area (ha)
Diện tích|Area
lô canh tác|cultivation plots
lô|plots
Lô canh tác|Cultivation plot
Lô|Plot
Toàn nông trại|Entire farm
Môi trường nông trại|Farm environment
Chỉ số mới nhất · chưa kết nối gateway|Latest readings · gateway not connected
Chỉ số IoT|IoT readings
Xem IoT|View IoT
Tiến độ mùa vụ|Crop progress
Theo dõi từng lô canh tác|Track each cultivation plot
Chưa cập nhật|Not updated
Chưa khai báo|Not specified
Thêm lô đất để theo dõi mùa vụ.|Add a plot to track crop progress.
Nhật ký gần đây|Recent journal entries
Hoạt động của nông hộ hiện tại|Activities for this farm
Quản lý đất, giống cây và mùa vụ|Manage land, crops and seasons
Thêm lô canh tác|Add cultivation plot
Thêm lô|Add plot
Quản lý riêng từng lô|Manage each plot separately
Số cây đã khai báo|Registered trees
Tổng cây được ghi nhận|Total trees recorded
Số cây|Trees
Hồ sơ canh tác|Cultivation records
Dữ liệu của|Data for
Năm trồng|Planting year
Tưới:|Irrigation:
Xem / sửa hồ sơ|View / edit record
Chưa có lô đất. Thêm lô đầu tiên.|No plots yet. Add your first plot.
Ảnh minh họa. Tích hợp bản đồ địa chính hoặc GPS thực tế sẽ được thực hiện khi có dữ liệu ranh giới.|Illustrative photo. GPS or cadastral maps require boundary data.
Hồ sơ lô canh tác|Plot record
Tên lô|Plot name
Cây / giống|Crop / variety
Ví dụ: Cà phê TR4|e.g. TR4 coffee
Giai đoạn|Growth stage
Trồng mới|New planting
Sinh trưởng|Vegetative growth
Ra hoa|Flowering
Đậu quả|Fruit set
Nuôi quả|Fruit development
Sau thu hoạch|Post-harvest
Hệ thống tưới|Irrigation system
Nhỏ giọt|Drip irrigation
Phun mưa|Sprinkler
Tưới gốc|Root irrigation
Lưu lô|Save plot
Xóa lô|Delete plot
Thu chi|Income and expenses
Ghi thu chi|Log transaction
Tháng báo cáo|Reporting month
Cân đối|Balance
Chi phí theo tuần|Weekly expenses
Chi phí theo hạng mục|Expenses by category
Chưa có chi phí.|No expenses yet.
Giao dịch trong tháng|Monthly transactions
Hỗ trợ chăm sóc và quản lý nông trại|Crop care and farm management support
Chưa kết nối AI thật. Nội dung chỉ là hướng dẫn kiểm tra chung, không phải chẩn đoán cây trồng.|No live AI connection. Guidance is general, not a crop diagnosis.
Tổng chi phí tháng này|Total expenses this month
Lá cà phê bị vàng|Yellow coffee leaves
Công việc còn lại|Remaining tasks
Hỏi về nông trại...|Ask about your farm...
Gửi|Send
Dữ liệu và tùy chỉnh|Data and preferences
Thông tin nông trại|Farm information
Dữ liệu trên thiết bị|On-device data
Nhật ký được lưu riêng theo nông hộ đang chọn trong trình duyệt này, chưa đồng bộ lên cloud. Hãy xuất bản sao lưu định kỳ.|Journal data is stored locally per farm and is not synced to the cloud. Export backups regularly.
Xuất JSON|Export JSON
Nhập JSON|Import JSON
Xóa dữ liệu nông hộ|Reset farm data
Phiên bản|Version
Quản lý nông hộ và tiện ích|Farm management and utilities
Quản lý doanh thu và chi phí|Manage revenue and expenses
Quản lý nông hộ|Manage farms
Hồ sơ và chuyển nông hộ|Profiles and workspace switching
Hỗ trợ theo dữ liệu nông hộ|Help based on farm data
PWA, sao lưu và dữ liệu|PWA, backups and data
Ngôn ngữ|Language
Chọn ngôn ngữ|Choose language
Tiếng Việt|Vietnamese
Tiếng Anh|English
Quan trắc môi trường và mẫu đất|Environmental monitoring and soil samples
Quan trắc nông trại|Farm monitoring
Đất & dinh dưỡng|Soil &amp; nutrition
Đất &amp; dinh dưỡng|Soil &amp; nutrition
thiết bị|devices
Chuyển workspace|Switch workspace
Thiết bị|Devices
Thiết bị đã đăng ký|Registered devices
Thiết bị của nông hộ|Farm devices
Đăng ký thiết bị IoT|Register IoT device
Đăng ký thiết bị|Register device
Đăng ký|Register
Mô phỏng đo|Simulate reading
Mô phỏng|Simulation
Chờ bộ thu dữ liệu|Awaiting gateway
Chưa kết nối bộ thu dữ liệu|Gateway not connected
Chưa kết nối|Not connected
Chưa có bộ thu dữ liệu|No gateway connected
Cảnh báo theo ngưỡng|Threshold alerts
Cảnh báo|Alerts
cảnh báo theo ngưỡng|threshold alerts
cảnh báo|alerts
Chỉ số cảm biến|Sensor readings
Chỉ số gần nhất|Latest readings
Chỉ số mới nhất|Latest readings
Giá trị gần nhất theo từng chỉ số|Latest value for each metric
Chọn trạm quan trắc|Select monitoring station
Trạm quan trắc|Monitoring stations
Độ ẩm đất|Soil moisture
Nhiệt độ đất|Soil temperature
Nhiệt độ không khí|Air temperature
Độ ẩm không khí|Air humidity
Độ dẫn điện EC|Electrical conductivity
pH đất|Soil pH
Ẩm đất|Soil moisture
Nhiệt độ KK|Air temperature
Nhiệt độ|Temperature
Độ ẩm|Humidity
Bản đo|Readings
bản đo|readings
Chưa có dữ liệu|No data
Chưa đo|Not measured
Chưa đặt ngưỡng|No threshold set
Trong ngưỡng cài đặt|Within set threshold
Dưới ngưỡng|Below threshold
Trên ngưỡng|Above threshold
Vượt ngưỡng|Above threshold
Vừa ghi|Just recorded
phút trước|min ago
giờ trước|hours ago
ngày trước|days ago
Nhập tay|Manual
Phân tích chi tiết|Detailed analysis
Chi tiết|Details
Nguồn bản đo|Reading source
Mọi nguồn|All sources
7 ngày|7 days
30 ngày|30 days
điểm đo|measurements
Thấp nhất|Minimum
Trung bình|Average
Cao nhất|Maximum
Ngưỡng cài đặt|Configured threshold
Ý nghĩa & cách đọc chỉ số|Interpretation &amp; how to read
Ý nghĩa &amp; cách đọc chỉ số|Interpretation &amp; how to read
Tỷ lệ độ ẩm do thiết bị báo cáo. Để diễn giải theo hàm lượng nước thể tích (VWC), cần biết phương pháp hiệu chuẩn của đầu dò.|Moisture reported by the device. Interpreting volumetric water content (VWC) requires probe calibration details.
Đối chiếu với loại đất, độ sâu đặt đầu dò và quan sát thực địa.|Compare with soil type, probe depth and field observations.
Nhiệt độ tại vị trí đầu dò trong đất, tính theo °C.|Temperature at the soil probe location, in °C.
So sánh các lần đo tại cùng độ sâu và thời điểm.|Compare measurements at the same depth and time.
Nhiệt độ không khí tại vị trí lắp cảm biến, tính theo °C.|Air temperature at the sensor location, in °C.
Đặt đầu dò trong nơi thông thoáng, có chắn bức xạ trực tiếp.|Place the sensor in a ventilated location shielded from direct radiation.
Độ ẩm tương đối của không khí (%RH).|Relative air humidity (%RH).
Diễn giải cùng nhiệt độ không khí và điều kiện đo.|Interpret alongside air temperature and measurement conditions.
Chỉ số pH biểu thị tính axit hoặc kiềm của mẫu. pH là thang logarit, không phải phần trăm.|pH indicates sample acidity or alkalinity, on a logarithmic scale rather than a percentage.
Ghi phương pháp đo và dung dịch hiệu chuẩn; không so sánh trực tiếp các phương pháp khác nhau.|Record the method and calibration solution; do not directly compare different methods.
Độ dẫn điện của môi trường đo, đơn vị mS/cm. EC phản ánh khả năng dẫn điện tổng thể, không nhận diện riêng từng chất dinh dưỡng.|Electrical conductivity in mS/cm reflects overall conductivity, not individual nutrient concentrations.
Cần biết phương pháp đo, nhiệt độ và độ ẩm mẫu trước khi kết luận.|Consider the method, temperature and sample moisture before interpreting results.
Thống kê tính theo các bản đo đã chọn, không phải trung bình theo thời gian. Không nội suy dữ liệu thiếu.|Statistics are based on selected observations, not time-weighted averages. Missing data is not imputed.
Bản đo gần nhất theo chỉ số · ngưỡng do người dùng đặt|Latest reading per metric · user-defined thresholds
Không phát hiện vượt ngưỡng trên các chỉ số có dữ liệu.|No threshold breaches detected among available measurements.
Chưa có bản đo trong phạm vi này|No readings in this range
Đổi khoảng thời gian hoặc nguồn dữ liệu.|Change the time range or data source.
Chưa có bản đo|No readings yet
Không có bản đo.|No readings.
Lần ghi gần nhất|Last recorded
Kết nối|Connection
Cấu hình|Configure
Cấu hình thiết bị|Device settings
Chọn để phân tích|Select a metric
Nhập chỉ số đo|Enter reading
Nhập chỉ số|Enter reading
Chỉ nhập giá trị đo thực sự có sẵn; bỏ trống chỉ số không đo được.|Enter actual measurements only; leave unavailable metrics blank.
Lưu bản đo|Save reading
Không đo|Not measured
Lịch sử đo|Reading history
bản ghi trong phạm vi · hiển thị 30 gần nhất|records in range · latest 30 shown
trạm · dữ liệu theo nông hộ|stations · data per farm
phiếu phân tích · trung & vi lượng|soil reports · secondary &amp; micronutrients
Mục IoT|IoT sections
Biểu đồ|Chart
theo thời gian, đơn vị|over time, unit
Phân tích mẫu đất|Soil analysis
Trung lượng và vi lượng · mg/kg|Secondary and micronutrients · mg/kg
Nhập mẫu|Add sample
Phiếu đo|Sample report
Thiết bị đã hiệu chuẩn|Calibrated device
Xem / sửa phiếu|View / edit report
Xem phiếu phân tích|View analysis report
Chưa có phiếu phân tích cho lô này.|No soil report for this plot.
Trung lượng|Secondary nutrients
Vi lượng|Micronutrients
Canxi|Calcium
Magie|Magnesium
Lưu huỳnh|Sulfur
Sắt|Iron
Kẽm|Zinc
Mangan|Manganese
Đồng|Copper
Bo|Boron
Molypden|Molybdenum
Thông tin mẫu đo|Sample information
Diễn giải kết quả|Interpret results
Kết quả phụ thuộc phương pháp lấy mẫu và phân tích. Không tự suy ra thiếu/thừa hoặc lượng phân bón từ pH, EC hay một giá trị mg/kg đơn lẻ. Cần ngưỡng tham chiếu phù hợp cây trồng, loại đất và phương pháp phân tích.|Results depend on sampling and analysis methods. Do not infer deficiencies or fertilizer rates from pH, EC or a single mg/kg value. Use references appropriate to crop, soil and analytical method.
Chưa có ngưỡng tham chiếu theo cây trồng và phương pháp đo. Không thể kết luận thiếu hoặc thừa từ kết quả này.|No crop- or method-specific reference range is available. This result cannot establish deficiency or excess.
Nhập kết quả trung – vi lượng|Enter secondary and micronutrient results
Kết quả phân tích|Analysis report
Ngày lấy mẫu|Sampling date
Phương pháp|Method
Nguồn / mã phiếu / phương pháp chiết|Source / report ID / extraction method
Tên phòng xét nghiệm hoặc phương pháp đo|Laboratory or measurement method
Không quy đổi kết quả từ đơn vị khác nếu chưa có căn cứ.|Do not convert other units without a documented basis.
Lưu kết quả|Save results
Tên thiết bị|Device name
Mã thiết bị|Device code
Nguồn dữ liệu|Data source
Thiết bị thật — chờ bộ thu dữ liệu|Physical device — awaiting gateway
Mô phỏng để thử nghiệm|Simulation for testing
Ngưỡng cảnh báo (tự cấu hình)|User-configured alert thresholds
Ẩm đất thấp (%)|Low soil moisture (%)
Ẩm đất cao (%)|High soil moisture (%)
Nhiệt độ không khí cao (°C)|High air temperature (°C)
Định danh dự kiến cho bộ thu dữ liệu MQTT|Proposed MQTT gateway identity
Chưa có broker hoặc credential thực tế.|No live broker or credentials.
Lưu thiết bị|Save device
Xóa thiết bị và bản đo|Delete device and readings
Chưa có thiết bị.|No devices yet.
Xuất CSV|Export CSV
Nguồn|Source
Thời gian|Time
% ngoài ngưỡng đã đặt|% outside configured range
°C vượt ngưỡng|°C above threshold
Danh sách nông hộ|Farm directory
Danh sách nông hộ và không gian dữ liệu riêng|Farm directory and separate workspaces
Tất cả nông hộ|All farms
Tất cả hồ sơ|All records
Đang hoạt động|Active
Ngưng hoạt động|Inactive
Lưu trữ|Archived
Đã lưu trữ|Archived
Có thể chuyển không gian dữ liệu|Workspace available
Tổng lô đang hoạt động|Total active plots
Chọn một nông hộ để mở nhật ký, tài chính và thiết bị của riêng hộ đó.|Choose a farm to open its own journal, finances and devices.
Tìm tên, chủ hộ, địa phương...|Search name, owner, location...
Tất cả trạng thái|All statuses
Lọc trạng thái|Filter status
Chưa có địa chỉ|No address
Chưa có chủ hộ|No owner
Mã|ID
Đang chọn|Selected
Mở không gian dữ liệu|Open workspace
Hồ sơ nông hộ|Farm profile
Hồ sơ|Profile
Hộ gia đình|Household
Hợp tác xã|Cooperative
Doanh nghiệp|Business
Trang trại|Farm
Tạo nông hộ mới|Create farm
Nông hộ mới|New farm
Tên nông hộ / tổ chức|Farm / organization name
Ví dụ: Nông hộ Ea Kao|e.g. Ea Kao farm
Chủ hộ / người phụ trách|Owner / contact
Địa phương|Location
Xã, huyện, tỉnh|Commune, district, province
Loại hình|Type
Gói dịch vụ (mô phỏng)|Service plan (demo)
Mô tả|Description
Thông tin sản xuất, mục tiêu...|Production details, goals...
Ngày tạo:|Created:
Lưu hồ sơ|Save profile
Lưu trữ nông hộ|Archive farm
Khôi phục hoạt động|Restore farm
Nông hộ mới có nhật ký, lô đất, thiết bị và tài chính trống hoàn toàn.|New farms start with empty journal, plots, devices and finances.
Phân tách dữ liệu theo nông hộ ở trình duyệt. Chưa có đăng nhập, xác thực thành viên hoặc cách ly bảo mật phía máy chủ.|Farm data is separated in this browser. No login, member authentication or server-side security isolation.
Không tìm thấy nông hộ.|No matching farms.
Tổng quan nền tảng|Platform overview
Theo dõi tenant, thành viên, thiết bị và tình trạng triển khai.|Monitor tenants, members, devices and deployment readiness.
Tạo nông hộ|Create farm
NÔNG KÝ · CONTROL PLANE|NÔNG KÝ · CONTROL PLANE
Quản trị nông nghiệp tập trung|Centralized farm administration
Quản lý không gian dữ liệu độc lập và sẵn sàng cho mô hình SaaS đa nông hộ.|Manage independent workspaces for a multi-tenant SaaS model.
Nông hộ hoạt động|Active farms
Tổng|Total
nông hộ|farms
Thành viên & vai trò|Members &amp; roles
Thành viên &amp; vai trò|Members &amp; roles
Thành viên|Members
Hồ sơ cục bộ|Local records
Thiết bị đăng ký|Registered devices
thiết bị mô phỏng|simulated devices
Tình trạng nền tảng|Platform status
Khả năng hiện tại của bản triển khai|Current deployment capabilities
Ứng dụng web|Web app
Đã triển khai trên Vercel|Deployed to Vercel
Lưu trữ dữ liệu|Data storage
Cục bộ|Local
Trình duyệt / LocalStorage|Browser / LocalStorage
Xác thực &amp; RLS|Authentication &amp; RLS
Chưa cấu hình|Not configured
Chưa có backend bảo mật|No secure backend
bản đo nhập tay / mô phỏng|manual / simulated readings
Phân bổ nông hộ|Farm distribution
Diện tích theo tenant đang hoạt động|Area by active tenant
Số liệu tổng hợp từ workspace trên thiết bị này, không phải telemetry production.|Totals from local workspaces, not production telemetry.
Danh sách truy cập nhanh|Quick access directory
Hoạt động quản trị gần đây|Recent admin activity
Nhật ký thao tác phát sinh từ phiên bản này|Activity generated by this prototype
Xem nhật ký|View audit log
Nhật ký kiểm toán|Audit log
Bảo mật & vận hành|Security &amp; operations
Bảo mật &amp; vận hành|Security &amp; operations
Chế độ demo|Demo mode
Về nông trại|Back to farm
Trạng thái|Status
Gói demo|Demo plan
Không có nông hộ phù hợp.|No matching farms.
Quản lý vòng đời tenant, phân loại và truy cập workspace.|Manage tenant lifecycle, classification and workspace access.
Danh mục tenant|Tenant directory
kết quả|results
Tên, mã nông hộ, địa phương...|Name, farm ID, location...
Trạng thái tenant|Tenant status
Tất cả gói|All plans
Gói dịch vụ là metadata mô phỏng, chưa có subscription hoặc tính phí. Lưu trữ nông hộ không xóa dữ liệu.|Plans are demo metadata, with no billing. Archiving a farm does not delete its data.
Danh mục membership theo từng tenant.|Membership directory per tenant.
Thêm thành viên (demo)|Add member (demo)
Thêm thành viên|Add member
Thành viên nông hộ|Farm members
hồ sơ · Không gửi lời mời thật|records · no invitations sent
Tìm tên hoặc email...|Search name or email...
Lọc tenant thành viên|Filter member tenant
Chưa có email|No email
Vai trò được thiết kế|Modeled roles
Vai trò|Role
Chỉnh sửa thành viên|Edit member
Chỉnh sửa|Edit
Chưa có thành viên phù hợp.|No matching members.
Chưa thực thi server-side|Not enforced server-side
Chủ nông hộ|Owner
Quản lý hồ sơ, thành viên, toàn bộ dữ liệu|Manage profile, members and all data
Quản lý lô, nhật ký, tài chính, thiết bị|Manage plots, journal, finances and devices
Quản lý|Manager
Nhân viên|Worker
Ghi nhật ký và cập nhật công việc|Log activities and update tasks
Người xem|Viewer
Xem báo cáo và chỉ số|View reports and measurements
Tên thành viên|Member name
Email (tùy chọn)|Email (optional)
Đây là hồ sơ phân quyền mô phỏng. Không tạo tài khoản hoặc gửi email tự động.|Demo role records only. No accounts created or automatic email sent.
Lưu thành viên|Save member
Quản lý thiết bị IoT|Manage IoT devices
Danh mục thiết bị của tất cả nông hộ.|Device directory across all farms.
Thiết bị trong danh sách|Devices in list
Theo bộ lọc|Filtered
Không phải thiết bị thật|Not physical devices
Chưa có kết nối live|No live connection
Trạng thái được phân loại theo chế độ cấu hình|Status is based on configured mode
Lọc tenant thiết bị|Filter device tenant
Lọc chế độ thiết bị|Filter device mode
Tất cả chế độ|All modes
Bản đo gần nhất|Latest reading
Mở IoT|Open IoT
Không có thiết bị phù hợp.|No matching devices.
Phân loại|Category
Nền tảng|Platform
Phân tích đất|Soil analysis
Theo dõi hoạt động thay đổi dữ liệu và cấu hình.|Track changes to data and configuration.
sự kiện · Tối đa 500 sự kiện cục bộ|events · up to 500 local events
Lọc tenant audit|Filter audit tenant
Lọc loại sự kiện|Filter event type
Tất cả loại sự kiện|All event types
Chưa có hoạt động. Tạo tenant, thành viên hoặc cập nhật dữ liệu để ghi nhật ký.|No activity yet. Create a tenant or member or update data to log events.
Nhật ký chỉ phục vụ kiểm thử UX. LocalStorage có thể bị sửa hoặc xóa; chưa phải audit log bất biến, chưa xác minh danh tính actor thực.|UX test audit only. LocalStorage can be modified or removed; not immutable or identity-verified.
Hiện trạng và điều kiện trước khi đưa dữ liệu thật vào hệ thống.|Readiness and prerequisites for real data.
Không production-ready|Not production-ready
Kiến trúc mục tiêu|Target architecture
Phân tách control plane và data plane.|Separate control plane and data plane.
Đã mô phỏng|Simulated
Đã mô hình hóa|Modeled
Dữ liệu và chuyển ngữ cảnh riêng trong browser.|Separate browser data and workspace context.
Quản lý danh mục vai trò cục bộ, chưa thực thi quyền.|Local role directory; permissions not enforced.
Chưa triển khai|Not implemented
Cần IdP, session bảo mật và xác minh danh tính.|Requires IdP, secure sessions and identity verification.
Cần tenant_id, RLS, composite keys, migration và test.|Requires tenant IDs, RLS, composite keys, migrations and tests.
MQTT & xác thực thiết bị|MQTT &amp; device authentication
Cần gateway, TLS, device identity và broker ACL.|Requires gateway, TLS, device identity and broker ACLs.
Cần audit server-side, retention và chống chỉnh sửa.|Requires server-side audit, retention and tamper protection.
Sao lưu JSON|JSON backup
Cần backup tự động, PITR, RTO/RPO và drill.|Requires automated backups, PITR, recovery objectives and drills.
Cần metrics, traces, logs và alerting theo tenant.|Requires per-tenant metrics, traces, logs and alerts.
Không nhập dữ liệu khách hàng hoặc thiết bị thực cho đến khi xác thực và kiểm thử tenant isolation phía server hoàn tất.|Do not enter real customer or device data until authentication and server-side tenant isolation have been verified.
Cài đặt ứng dụng trên thiết bị|Install app on your device
Ứng dụng Nông Ký · Truy cập nông hộ|Client PWA · Open farm workspace
Đang chạy như ứng dụng|Running standalone
Trình duyệt|Browser
Cài Nông Ký để truy cập nhanh từ màn hình chính. Dữ liệu nhật ký lưu trên thiết bị, chưa đồng bộ lên cloud.|Install Nông Ký for quick home-screen access. Journal data remains on your device, without cloud sync.
Thông tin ứng dụng|PWA information
Cài Nông Ký|Install Nông Ký
Đã lưu giao diện ngoại tuyến|App shell cached
Đang chuẩn bị dữ liệu ngoại tuyến|Offline cache: preparing / unconfirmed
Đang kết nối mạng|Online
Đang ngoại tuyến|Offline
Trên iOS: mở bằng Safari, chọn Chia sẻ → Thêm vào MH chính. Trên Android: dùng nút cài đặt hoặc menu trình duyệt.|On iOS, open Safari and use Share → Add to Home Screen. On Android, use Install or the browser menu.
Cài Nông Ký trên điện thoại|Install Nông Ký on your phone
Nhật ký nhà nông · Ứng dụng Nông Ký|Farm journal · Client PWA
Android / Chrome: mở menu ⋮ →|Android / Chrome: open menu ⋮ →
Cài đặt ứng dụng|Install app
hoặc Thêm vào màn hình chính.|or Add to Home Screen.
iPhone / Safari: chọn Chia sẻ →|iPhone / Safari: select Share →
Thêm vào màn hình chính|Add to Home Screen
Mở biểu tượng Nông Ký để truy cập nông hộ đã chọn.|Open Nông Ký to access your selected workspace.
Mở ứng dụng khi có mạng ít nhất một lần để tải cache. Dữ liệu lưu trên thiết bị, chưa có sync.|Open the app online at least once to cache it. Data stays on-device, without sync.
Đã hiểu|Got it
Đã lưu nhật ký|Entry saved
Đã lưu lô canh tác|Plot saved
Đã thêm công việc|Task added
Đã cập nhật công việc|Task updated
Đã lưu thông tin|Information saved
Đã xóa|Deleted
Đã xóa công việc|Task deleted
Đã xóa lô|Plot deleted
Đã lưu thiết bị|Device saved
Đã thêm bản đo mô phỏng|Simulated reading added
Đã lưu bản đo nhập tay|Manual reading saved
Đã lưu kết quả phân tích|Analysis saved
Đã chuyển sang|Switched to
Đã tạo nông hộ riêng|Farm created
Đã cập nhật hồ sơ|Profile updated
Đã cập nhật trạng thái|Status updated
Đã nhập bản sao lưu cho nông hộ hiện tại|Backup imported for current farm
Đã xóa dữ liệu nông hộ đang chọn|Selected farm data reset
Không đủ bộ nhớ. Hãy xuất bản sao lưu.|Storage full. Please export a backup.
Không đủ bộ nhớ để lưu nông hộ.|Not enough storage to save farm.
Xóa nhật ký này?|Delete this entry?
Xóa công việc?|Delete this task?
Xóa lô này?|Delete this plot?
Xóa thiết bị cùng toàn bộ bản đo của nó?|Delete this device and all its readings?
Xóa dữ liệu của nông hộ đang chọn? Các nông hộ khác không bị ảnh hưởng.|Reset this farm's data? Other farms are unaffected.
Thay thế dữ liệu của nông hộ đang chọn bằng bản sao lưu?|Replace current farm data with this backup?
Lô có bản ghi liên quan, không thể xóa.|Plot has related records and cannot be deleted.
Tệp sao lưu không hợp lệ.|Invalid backup file.
Nông hộ đã thay đổi. Vui lòng chọn lại bản sao lưu.|Farm changed. Please select the backup again.
Trình duyệt chưa hỗ trợ nhận dạng giọng nói.|Speech recognition is not supported in this browser.
Đang nghe…|Listening…
Không thể nhận dạng giọng nói.|Unable to recognize speech.
Không thể mở microphone.|Unable to open microphone.
Chọn ảnh nhỏ hơn 2 MB.|Choose an image under 2 MB.
Kiểm tra tên, mã và khoảng ngưỡng.|Check name, code and threshold range.
Mã thiết bị đã tồn tại trong nông hộ.|Device code already exists in this farm.
Thiết bị không tồn tại.|Device does not exist.
Nhập ít nhất một chỉ số.|Enter at least one measurement.
Nhập nguồn và ít nhất một kết quả.|Enter a source and at least one result.
Tên nông hộ không được trống.|Farm name is required.
Nông hộ này chưa hoạt động.|This farm is inactive.
Nông hộ đã lưu trữ. Hãy khôi phục trước.|Farm is archived. Restore it first.
Chuyển sang nông hộ khác trước khi lưu trữ.|Switch to another farm before archiving.
Lưu trữ nông hộ? Dữ liệu được giữ nguyên.|Archive farm? Data will be retained.
Khôi phục nông hộ?|Restore farm?
Đã xóa thiết bị|Device deleted
Đã cài Nông Ký|Nông Ký installed
Đã bỏ qua cài đặt|Installation dismissed
Đã chấp nhận cài đặt|Installation accepted
Nông Ký đang chạy như ứng dụng độc lập.|Nông Ký is running in standalone mode.
Mở menu trình duyệt để cài ứng dụng.|Open the browser menu to install.
Xem tất cả|View all
Xem theo ngày|View by date
Xem / sửa|View / edit
Mở|Open
cây|trees
lít|L
giờ|hours
công|workdays
tấn|tonnes
năm|year
hoạt động|activities
Thử nghiệm|Pilot
Tiêu chuẩn|Standard
Mã nông hộ|Farm ID
Hồ sơ và chuyển nông hộ|Profile and switch farm
Mô phỏng|Simulation
Đang kết nối mạng|Online
Đang ngoại tuyến|Offline
Phiên bản 0.16.2 · Nông Ký|Version 0.16.2 · Nông Ký
`.trim().split('\n').map(line=>{const i=line.indexOf('|');return [line.slice(0,i),line.slice(i+1)]}));
const escapeRx=s=>s.replace(/[.*+?^$\{\}()|\[\]\\]/g,'\\$&');
const phraseRx=new RegExp('(?<![\\p{L}\\p{N}_])(?:'+Object.keys(dictionary).sort((a,b)=>b.length-a.length).map(escapeRx).join('|')+')(?![\\p{L}\\p{N}_])','gu');
function tr(v){let s=String(v??'');if(locale!=='en')return s;return dictionary[s]??s.replace(phraseRx,x=>dictionary[x]??x)}
function trPlain(v){return tr(v).replace(/&amp;/g,'&')}
// Escaped data remains unchanged even when it happens to contain a UI label.
function localeHTML(html){
 if(locale==='vi')return html;
 // Preserve option values when old forms used the label as the implicit value.
 html=html.replace(/<option\b([^>]*)>([^<]*)<\/option>/gi,(all,attrs,label)=>/\bvalue\s*=/.test(attrs)?all:'<option'+attrs+' value="'+label.replace(/"/g,'&quot;')+'">'+label+'</option>');
 return html.split(/(<[^>]*>)/g).map(x=>x.startsWith('<')?x.replace(/\b(aria-label|placeholder|title|alt)="([^"]*)"/g,(_,k,v)=>k+'="'+tr(v)+'"'):tr(x)).join('');
}
function localeSwitcher(){return '<label class="locale-switch"><span class="sr-only">Ngôn ngữ</span><select id="locale-select" aria-label="Chọn ngôn ngữ"><option value="vi" '+(locale==='vi'?'selected':'')+'>🇻🇳 VI</option><option value="en" '+(locale==='en'?'selected':'')+'>🇬🇧 EN</option></select></label>'}
function setLocale(v){if(!['vi','en'].includes(v))return;locale=v;try{localStorage.setItem(LANG_KEY,v)}catch{}if(document.documentElement)document.documentElement.lang=v;render()}
function localeChange(el){if(el.id==='locale-select'||el.id==='settings-locale'){setLocale(el.value);return true}return false}
function localeSetting(){return '<section class="locale-settings"><h2>Ngôn ngữ</h2><select id="settings-locale" aria-label="Chọn ngôn ngữ"><option value="vi" '+(locale==='vi'?'selected':'')+'>Tiếng Việt</option><option value="en" '+(locale==='en'?'selected':'')+'>Tiếng Anh</option></select></section>'}
function askConfirm(text){return confirm(trPlain(text))}
