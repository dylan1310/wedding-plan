// Ảnh minh họa cho danh sách nhà cung cấp tham khảo (id 1–18): ảnh Unsplash (giấy phép Unsplash, dùng miễn phí),
// KHÔNG phải ảnh của nhà cung cấp đó. Giao diện luôn ghi "Ảnh minh họa" và tên tác giả.
// File: public/vendors/<id>.jpg, tải từ images.unsplash.com/photo-<photo>?w=900.
const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/'
const RAW = {
  1: ['1761114905078-163aa92141c8', 'lucastphotography'],
  2: ['1779308936221-89739e035a53', 'simplythrilled_'],
  3: ['1761110787206-2cc164e4913c', 'lucastphotography'],
  4: ['1765947384834-3bdcffcaffff', 'fotogugu'],
  5: ['1780337092331-6580fd9ccb47', 'jonathanborba'],
  6: ['1783314867628-220ab03cac99', 'manyasivanandam'],
  7: ['1721401870202-8e2264ecced2', 'elmartinbaron'],
  8: ['1715285977649-4a83c0820399', 'arununnikrishnan'],
  9: ['1735052712464-9d24b69be5f5', 'ikshanaproductions'],
  10: ['1571753217087-980e556e16ea', 'eugenivy_now'],
  11: ['1735052712489-f45220126a0c', 'ikshanaproductions'],
  12: ['1630526720753-aa4e71acf67d', 'studiowilliams'],
  13: ['1599142296733-1c1f2073e6de', 'brittneyweng'],
  14: ['1774009501393-bac5a0a11afc', 'soujest'],
  15: ['1773688189414-7637b9b138e1', 'alexandermassph'],
  16: ['1606800052052-a08af7148866', 'sandym10'],
  17: ['1535262412227-85541e910204', 'd1280'],
  18: ['1600091166971-7f9faad6c1e2', 'bundo'],
}
export const STOCK_PHOTOS = Object.fromEntries(Object.entries(RAW).map(([id, [photo, user]]) => [id, {
  src: BASE + 'vendors/' + id + '.jpg', photo, user, profile: 'https://unsplash.com/@' + user,
}]))
