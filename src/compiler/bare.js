// جدول بأسماء يكتبها المبرمج: ما فيه إلا اللي انحط فيه. بدونها «constructor» يلقى شي ورثه من JavaScript
export const bare = (...ts) => { for (const t of ts) Object.setPrototypeOf(t, null); return ts[0] }
