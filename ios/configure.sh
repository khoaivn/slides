#!/bin/sh
set -eu
cd "$(dirname "$0")"
file=SlideRemote/GoogleService-Info.plist
if [ ! -f "$file" ]; then
  echo "Thiếu ios/$file. Tải cấu hình ứng dụng iOS từ Firebase." >&2
  exit 1
fi
read_field() {
  /usr/bin/plutil -extract "$1" raw -o - "$file"
}
if [ "$(read_field PROJECT_ID)" != slides-35d62 ]; then
  echo "Chọn ứng dụng iOS thuộc dự án slides-35d62." >&2
  exit 1
fi
bundle=$(read_field BUNDLE_ID)
scheme=$(read_field REVERSED_CLIENT_ID)
case "$bundle" in
  ''|*[!A-Za-z0-9.-]*) echo "Bundle ID không hợp lệ." >&2; exit 1 ;;
esac
case "$scheme" in
  *[!A-Za-z0-9.-]*) exit 1 ;;
  com.googleusercontent.apps.*) ;;
  *) echo "Cần bật Google Sign-In và tải lại cấu hình." >&2; exit 1 ;;
esac
printf 'PRODUCT_BUNDLE_IDENTIFIER = %s\nGOOGLE_SCHEME = %s\n' "$bundle" "$scheme" >Local.xcconfig
echo "Đã cấu hình Slide Remote cho $bundle."
