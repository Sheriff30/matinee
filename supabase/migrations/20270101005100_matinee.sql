-- Matinee, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists matinee;
grant usage on schema matinee to anon, authenticated, service_role;

create table matinee.titles (
  slug text primary key,
  title_en text not null,
  title_ar text not null,
  year smallint not null,
  category text not null check (category in ('movie', 'series')),
  rating text not null check (rating in ('E', 'PG', '18+')),
  genre text not null check (genre in ('adventure', 'comedy', 'documentary', 'drama', 'nature', 'space')),
  minutes smallint not null,
  about_en text not null,
  about_ar text not null,
  is_trending boolean not null default false,
  position smallint not null unique
);

create table matinee.episodes (
  title text not null references matinee.titles on delete cascade,
  number smallint not null,
  name_en text not null,
  name_ar text not null,
  minutes smallint not null,
  primary key (title, number)
);

create table matinee.bookmarks (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null references matinee.titles on delete cascade,
  at timestamptz not null default now(),
  primary key (user_id, title)
);
create index bookmarks_title on matinee.bookmarks (title);

-- Where somebody stopped. A film is its own first episode.
create table matinee.progress (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null references matinee.titles on delete cascade,
  episode smallint not null default 1 check (episode between 1 and 99),
  seconds integer not null check (seconds between 0 and 86400),
  is_finished boolean not null default false,
  at timestamptz not null default now(),
  primary key (user_id, title)
);
create index progress_title on matinee.progress (title);

create table matinee.stars (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null references matinee.titles on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  primary key (user_id, title)
);
create index stars_title on matinee.stars (title);

alter table matinee.titles enable row level security;
alter table matinee.episodes enable row level security;
alter table matinee.bookmarks enable row level security;
alter table matinee.progress enable row level security;
alter table matinee.stars enable row level security;

create policy "everyone reads" on matinee.titles for select to anon, authenticated using (true);
create policy "everyone reads" on matinee.episodes for select to anon, authenticated using (true);
grant select on matinee.titles, matinee.episodes to anon, authenticated;

create policy "own" on matinee.bookmarks for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own" on matinee.progress for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own" on matinee.stars for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, delete on matinee.bookmarks to authenticated;
grant select, insert, update, delete on matinee.progress, matinee.stars to authenticated;

-- What everybody thinks of each one, without saying who.
create function matinee.scores() returns table (title text, average numeric, votes bigint) language sql stable security definer set search_path = '' as $$
  select s.title, round(avg(s.stars), 1), count(*) from matinee.stars s group by s.title
$$;
revoke execute on function matinee.scores() from public;
grant execute on function matinee.scores() to anon, authenticated;

insert into matinee.titles (slug, title_en, title_ar, year, category, rating, genre, minutes, about_en, about_ar, is_trending, position) values
  ('beyond-earth', 'Beyond Earth', 'ما وراء الأرض', 2019, 'movie', 'PG', 'adventure', 118, 'A surveyor lands on the only dry rock of an ocean world. The tide is due back in nine hours. Somebody has already built a cairn.', 'مسّاح بينزل على الصخرة الوحيدة الناشفة في كوكب كله بحر. والمد راجع بعد تسع ساعات. بس فيه حد بنى كوم حجارة قبله.', true, 1),
  ('bottom-gear', 'Bottom Gear', 'على الأول', 2021, 'movie', 'PG', 'adventure', 96, 'Two mechanics have one weekend to make a wreck race again. The engine agrees. The brakes have not been asked.', 'اتنين ميكانيكية قدامهم ويك إند واحد يرجّعوا خردة للسباق. الموتور موافق. الفرامل محدش سألها.', true, 2),
  ('undiscovered-cities', 'Undiscovered Cities', 'مدن لم تُكتشف', 2019, 'series', 'E', 'documentary', 44, 'One old car, no map and a rule: always take the road without a sign. Some of them lead to a town. Most of them lead to lunch.', 'عربية قديمة، ومن غير خريطة، وقاعدة واحدة: خد دايمًا الطريق اللي مالوش يافطة. شوية منهم بيودّوا لبلد. ومعظمهم بيودّوا للغدا.', true, 3),
  ('1998', '1998', '1998', 2021, 'movie', '18+', 'drama', 107, 'A box of tapes turns up in an attic. Every one of them is labelled with a date, and one of the dates is tomorrow.', 'صندوق شرايط بيظهر فوق السندرة. كل شريط مكتوب عليه تاريخ، وواحد من التواريخ بكرة.', true, 4),
  ('dark-side-of-the-moon', 'Dark Side of the Moon', 'الوجه المظلم للقمر', 2018, 'series', 'PG', 'space', 52, 'A radio crew spends one month where Earth cannot be seen. On the ninth night, something answers in their own voices.', 'طقم راديو بيقضي شهر في مكان الأرض ما بتبانش منه. وفي الليلة التاسعة، حاجة بترد عليهم بأصواتهم هما.', true, 5),
  ('the-great-lands', 'The Great Lands', 'الأراضي العظيمة', 2019, 'movie', 'E', 'nature', 88, 'One valley, filmed from the same stone for a year. The mountains do very little. Everything else does the rest.', 'وادي واحد، متصور من نفس الحجر سنة كاملة. الجبال ما بتعملش كتير. والباقي كله على الباقي.', false, 6),
  ('the-diary', 'The Diary', 'المفكرة', 2019, 'series', 'PG', 'drama', 41, 'A man finds his own handwriting in a notebook he has never owned. It is up to date. It is a little ahead, in fact.', 'راجل بيلاقي خطه في كراسة عمره ما اشتراها. مكتوبة لحد النهارده. والحقيقة سابقة شوية.', false, 7),
  ('earths-untouched', 'Earth’s Untouched', 'أرض لم تُمس', 2017, 'movie', '18+', 'nature', 94, 'There are forty-one places no one has ever stood. This crew flies over all of them, and lands on none.', 'فيه واحد وأربعين مكان محدش وقف فيهم قبل كده. الفريق ده بيطير فوقهم كلهم، وما بينزلش على ولا واحد.', false, 8),
  ('no-land-beyond', 'No Land Beyond', 'لا أرض بعدها', 2019, 'movie', 'E', 'drama', 102, 'The last ferry of the season leaves without him. The island has eleven people, one phone, and a very long winter.', 'آخر عبّارة في الموسم مشيت من غيره. والجزيرة فيها حداشر واحد، وتليفون واحد، وشتا طويل جدًا.', false, 9),
  ('during-the-hunt', 'During the Hunt', 'أثناء الصيد', 2016, 'series', 'PG', 'nature', 47, 'Told entirely from the side that is being chased. You will not see a hunter. You will hear every one of them.', 'محكية كلها من ناحية اللي بيتجري وراه. مش هتشوف صياد واحد. بس هتسمعهم كلهم.', false, 10),
  ('autosport-the-series', 'Autosport the Series', 'أوتوسبورت: المسلسل', 2016, 'series', '18+', 'adventure', 49, 'Night racing on public roads was banned in 1989. The drivers did not all get the letter.', 'سباقات الليل في الشوارع اتمنعت سنة 1989. بس الجواب ما وصلش لكل السواقين.', false, 11),
  ('same-answer-ii', 'Same Answer II', 'نفس الإجابة 2', 2017, 'movie', 'E', 'comedy', 91, 'He won the chess game last year. So did his opponent. This year, somebody is going to have to lose.', 'هو كسب دور الشطرنج السنة اللي فاتت. واللي قدامه كسب برضو. السنة دي لازم حد يخسر.', false, 12),
  ('below-echo', 'Below Echo', 'تحت الصدى', 2016, 'series', 'PG', 'space', 45, 'A cave that repeats what you say, a second later, corrected.', 'كهف بيعيد كلامك وراك بثانية، بس متصحّح.', false, 13),
  ('the-rockies', 'The Rockies', 'الروكيز', 2015, 'series', 'E', 'nature', 43, 'A waterfall, three seasons and the ranger who counts it. Yes, counts it. He has his reasons.', 'شلال، وتلات فصول، وحارس الغابة اللي بيعدّه. أيوه، بيعدّه. وعنده أسبابه.', false, 14),
  ('relentless', 'Relentless', 'بلا هوادة', 2017, 'movie', 'PG', 'drama', 99, 'A stadium, eighty thousand people, and a roadie who has to find one loose cable before the lights go up.', 'استاد، وتمانين ألف واحد، وعامل مسرح لازم يلاقي سلك واحد سايب قبل ما النور يولع.', false, 15),
  ('community-of-ours', 'Community of Ours', 'حارتنا', 2018, 'series', '18+', 'comedy', 29, 'Four retired men, one chess table and the council’s plan to move it two metres to the left.', 'أربع رجالة على المعاش، وترابيزة شطرنج واحدة، وخطة الحي إنها تتنقل مترين على الشمال.', false, 16),
  ('van-life', 'Van Life', 'حياة العربية', 2015, 'movie', 'PG', 'comedy', 93, 'He sold the house to buy freedom. Freedom does not start in the cold, and has to be pushed.', 'باع البيت عشان يشتري الحرية. والحرية ما بتدورش في السقعة، ومحتاجة زقة.', false, 17),
  ('the-heiress', 'The Heiress', 'الوريثة', 2021, 'movie', 'PG', 'drama', 121, 'The castle has ninety rooms and one owner nobody has met. The new gardener has been given ninety keys.', 'القلعة فيها تسعين أوضة، ومالك واحد محدش قابله. والجنايني الجديد استلم تسعين مفتاح.', false, 18),
  ('off-the-track', 'Off the Track', 'خارج المضمار', 2017, 'movie', '18+', 'adventure', 97, 'One wet night, two rivals and a tow truck that arrived much too soon.', 'ليلة واحدة مبلولة، واتنين منافسين، وونش وصل أسرع من اللازم.', false, 19),
  ('whispering-hill', 'Whispering Hill', 'التل الهامس', 2017, 'movie', 'E', 'drama', 86, 'The fog comes up every evening at six. The village comes down.', 'الشبورة بتطلع كل يوم الساعة ستة. والقرية بتنزل.', false, 20),
  ('112', '112', '112', 2013, 'series', 'PG', 'drama', 38, 'One ambulance, one night shift, told between two traffic lights.', 'عربية إسعاف واحدة، ووردية ليل واحدة، محكية بين إشارتين مرور.', false, 21),
  ('lone-heart', 'Lone Heart', 'قلب وحيد', 2017, 'movie', 'E', 'drama', 90, 'A boy decides to live in the forest until somebody apologises. The forest is more patient than he is.', 'ولد قرر يعيش في الغابة لحد ما حد يعتذر له. بس الغابة صبرها أطول منه.', false, 22),
  ('production-line', 'Production Line', 'خط الإنتاج', 2018, 'series', 'PG', 'documentary', 36, 'How a thing gets made, from the last person to touch it back to the first.', 'إزاي الحاجة بتتعمل، من آخر واحد لمسها لحد أول واحد.', false, 23),
  ('dogs', 'Dogs', 'كلاب', 2016, 'series', 'E', 'comedy', 22, 'Six very good dogs take a very hard exam.', 'ست كلاب شاطرين جدًا بيدخلوا امتحان صعب جدًا.', false, 24),
  ('asia-in-24-days', 'Asia in 24 Days', 'آسيا في 24 يوم', 2020, 'series', 'PG', 'documentary', 46, 'Twenty-four days, eleven trains and one promise: no planes, whatever happens. Something happens on day two.', 'أربعة وعشرين يوم، وحداشر قطر، ووعد واحد: مفيش طيارات مهما حصل. وفي اليوم التاني حصل.', false, 25),
  ('the-tasty-tour', 'The Tasty Tour', 'جولة الطعم', 2016, 'series', 'PG', 'documentary', 31, 'A cook visits people who only make one dish, and asks them why. Nobody answers before he has eaten.', 'طباخ بيزور ناس بتعمل طبق واحد بس، ويسألهم ليه. ومحدش بيرد قبل ما ياكل.', false, 26),
  ('darker', 'Darker', 'أظلم', 2017, 'movie', '18+', 'space', 104, 'The desert observatory loses a star. By morning it has lost four, and they are in a row.', 'مرصد الصحرا بيفقد نجمة. وعلى الصبح بقوا أربعة، وواقفين طابور.', false, 27),
  ('unresolved-cases', 'Unresolved Cases', 'قضايا لم تُحل', 2018, 'series', '18+', 'drama', 42, 'A detective reopens the files that everybody agreed about. He never agreed.', 'محقق بيفتح تاني الملفات اللي الكل متفق عليها. هو عمره ما اتفق.', false, 28),
  ('mission-saturn', 'Mission: Saturn', 'المهمة: زحل', 2017, 'movie', 'PG', 'space', 127, 'Seven years there, one hour to look, seven years back. The whole crew says yes before anyone mentions the hour.', 'سبع سنين رايح، وساعة تتفرج، وسبع سنين راجع. الطقم كله وافق قبل ما حد يجيب سيرة الساعة.', false, 29);

insert into matinee.episodes (title, number, name_en, name_ar, minutes) values
  ('undiscovered-cities', 1, 'No Signal', 'مفيش شبكة', 43),
  ('undiscovered-cities', 2, 'The Town With One Clock', 'البلد أم ساعة واحدة', 46),
  ('undiscovered-cities', 3, 'Back Before Dark', 'نرجع قبل الضلمة', 44),
  ('dark-side-of-the-moon', 1, 'Loss of Signal', 'فقدان الإشارة', 51),
  ('dark-side-of-the-moon', 2, 'Nine Nights', 'تسع ليالي', 54),
  ('dark-side-of-the-moon', 3, 'Say Again', 'كرر تاني', 52),
  ('the-diary', 1, 'Page One', 'الصفحة الأولى', 40),
  ('the-diary', 2, 'Someone Else’s Coffee', 'قهوة حد تاني', 43),
  ('the-diary', 3, 'Blank Pages', 'صفحات فاضية', 41),
  ('during-the-hunt', 1, 'Upwind', 'عكس الريح', 46),
  ('during-the-hunt', 2, 'The Long Field', 'الغيط الطويل', 49),
  ('during-the-hunt', 3, 'First Snow', 'أول تلج', 47),
  ('autosport-the-series', 1, 'Green Light', 'نور أخضر', 48),
  ('autosport-the-series', 2, 'Borrowed Tyres', 'كاوتش سلف', 51),
  ('autosport-the-series', 3, 'The Letter', 'الجواب', 49),
  ('below-echo', 1, 'Hello', 'ألو', 44),
  ('below-echo', 2, 'Hello, Everyone', 'ألو يا جماعة', 47),
  ('below-echo', 3, 'What Did You Say?', 'قلت إيه؟', 45),
  ('the-rockies', 1, 'Meltwater', 'مية التلج', 42),
  ('the-rockies', 2, 'Low August', 'أغسطس الشحيح', 45),
  ('the-rockies', 3, 'The Freeze', 'التجمّد', 43),
  ('community-of-ours', 1, 'Check', 'كش', 28),
  ('community-of-ours', 2, 'The Petition', 'العريضة', 31),
  ('community-of-ours', 3, 'Two Metres', 'مترين', 29),
  ('112', 1, '22:00', '22:00', 37),
  ('112', 2, '02:15', '02:15', 40),
  ('112', 3, 'Handover', 'تسليم', 38),
  ('production-line', 1, 'A Spoon', 'معلقة', 35),
  ('production-line', 2, 'A Bell', 'جرس', 38),
  ('production-line', 3, 'A Key', 'مفتاح', 36),
  ('dogs', 1, 'Sit', 'اقعد', 21),
  ('dogs', 2, 'Stay', 'استنى', 24),
  ('dogs', 3, 'The Sausage', 'السوسيس', 22),
  ('asia-in-24-days', 1, 'Day Two', 'اليوم التاني', 45),
  ('asia-in-24-days', 2, 'The Night Train', 'قطر الليل', 48),
  ('asia-in-24-days', 3, 'Day Twenty-Four', 'اليوم الأربعة وعشرين', 46),
  ('the-tasty-tour', 1, 'Beans', 'فول', 30),
  ('the-tasty-tour', 2, 'Noodles', 'نودلز', 33),
  ('the-tasty-tour', 3, 'Bread', 'عيش', 31),
  ('unresolved-cases', 1, 'The Window Seat', 'كرسي الشباك', 41),
  ('unresolved-cases', 2, 'Row Nine', 'الصف التاسع', 44),
  ('unresolved-cases', 3, 'Landing', 'هبوط', 42);
