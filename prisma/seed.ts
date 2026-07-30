import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Local static files in /public/images - no external network call, so this
// can never fail the way a third-party placeholder service could.
function localImage(categorySlug: string) {
  return `/images/category-${categorySlug}.png`;
}

function daysAgo(days: number, hour: number, minute: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

const body = (paragraphs: string[]) => paragraphs.map((p) => `<p>${p}</p>`).join("\n");

async function main() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error("Set ADMIN_USERNAME and ADMIN_PASSWORD in .env before seeding.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.admin.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });

  const existingSettings = await prisma.siteSettings.findFirst();
  await prisma.siteSettings.upsert({
    where: { id: existingSettings?.id ?? "__none__" },
    update: {},
    create: {
      siteName: "The Daily Wire",
      tagline: "Independent news, reported and edited daily.",
      aboutText:
        "The Daily Wire is a demo news site built to test publishing, categories, ads, and search. Replace this text from Admin \u2192 Settings with your own About copy.",
      footerNote: "Independent news, reported and edited daily.",
    },
  });

  const categoryDefs: { name: string; nameHi: string }[] = [
    { name: "National", nameHi: "राष्ट्रीय" },
    { name: "World", nameHi: "विश्व" },
    { name: "Business", nameHi: "व्यापार" },
    { name: "Entertainment", nameHi: "मनोरंजन" },
    { name: "Sports", nameHi: "खेल" },
    { name: "Technology", nameHi: "तकनीक" },
  ];

  const categories: Record<string, { id: string; slug: string }> = {};
  for (const c of categoryDefs) {
    const slug = c.name.toLowerCase();
    const cat = await prisma.category.upsert({
      where: { slug },
      update: { nameHi: c.nameHi },
      create: { name: c.name, nameHi: c.nameHi, slug },
    });
    categories[c.name] = cat;
  }

  type Demo = {
    title: string;
    titleHi: string;
    slug: string;
    excerpt: string;
    excerptHi: string;
    body: string;
    bodyHi: string;
    category: string;
    tags: string[];
    isBreaking?: boolean;
    isFeatured?: boolean;
    publishedAt: Date;
    views: number;
  };

  const demoArticles: Demo[] = [
    {
      title: "Parliament Passes New Infrastructure Bill",
      titleHi: "संसद ने नया अवसंरचना विधेयक पारित किया",
      slug: "parliament-passes-new-infrastructure-bill",
      excerpt:
        "Lawmakers approved a sweeping investment package aimed at upgrading roads, rail, and digital connectivity across the country.",
      excerptHi:
        "सांसदों ने सड़कों, रेल और डिजिटल कनेक्टिविटी को उन्नत करने के उद्देश्य से एक व्यापक निवेश पैकेज को मंजूरी दी।",
      body: body([
        "Lawmakers voted late Tuesday to approve a multi-year infrastructure package, clearing the way for upgrades to highways, rail corridors, and rural broadband over the next five years.",
        "Supporters say the bill will create jobs and modernize aging systems, while critics have raised questions about long-term funding and oversight.",
        "Implementation is expected to begin in phases starting next quarter, with the first funds directed toward regions with the most urgent infrastructure needs.",
      ]),
      bodyHi: body([
        "सांसदों ने मंगलवार देर रात एक बहु-वर्षीय अवसंरचना पैकेज को मंजूरी देने के लिए मतदान किया, जिससे अगले पांच वर्षों में राजमार्गों, रेल गलियारों और ग्रामीण ब्रॉडबैंड के उन्नयन का मार्ग प्रशस्त हुआ।",
        "समर्थकों का कहना है कि यह विधेयक रोजगार पैदा करेगा और पुरानी प्रणालियों का आधुनिकीकरण करेगा, जबकि आलोचकों ने दीर्घकालिक फंडिंग और निगरानी को लेकर सवाल उठाए हैं।",
        "क्रियान्वयन अगली तिमाही से चरणों में शुरू होने की उम्मीद है, जिसमें पहला धन उन क्षेत्रों की ओर निर्देशित किया जाएगा जहां अवसंरचना की सबसे अधिक आवश्यकता है।",
      ]),
      category: "National",
      tags: ["politics", "infrastructure"],
      isBreaking: true,
      isFeatured: true,
      publishedAt: daysAgo(0, 9, 15),
      views: 3420,
    },
    {
      title: "State Governments Begin Phase Two of Digital ID Rollout",
      titleHi: "राज्य सरकारों ने डिजिटल आईडी रोलआउट का दूसरा चरण शुरू किया",
      slug: "state-governments-digital-id-phase-two",
      excerpt: "The next stage of the national digital identity program expands to smaller towns and rural districts.",
      excerptHi: "राष्ट्रीय डिजिटल पहचान कार्यक्रम का अगला चरण छोटे शहरों और ग्रामीण जिलों तक विस्तारित हुआ।",
      body: body([
        "Officials confirmed that phase two of the digital identity program is now underway, extending access to residents in smaller towns and rural districts.",
        "The program aims to simplify access to public services by linking identity verification across multiple government platforms.",
        "Local offices report longer queues in the first week as demand outpaces available enrollment slots.",
      ]),
      bodyHi: body([
        "अधिकारियों ने पुष्टि की कि डिजिटल पहचान कार्यक्रम का दूसरा चरण अब शुरू हो गया है, जिससे छोटे शहरों और ग्रामीण जिलों के निवासियों को पहुंच मिल रही है।",
        "इस कार्यक्रम का उद्देश्य कई सरकारी प्लेटफार्मों में पहचान सत्यापन को जोड़कर सार्वजनिक सेवाओं तक पहुंच को सरल बनाना है।",
        "स्थानीय कार्यालयों में पहले सप्ताह में मांग नामांकन क्षमता से अधिक होने के कारण लंबी कतारें देखी गई हैं।",
      ]),
      category: "National",
      tags: ["policy"],
      publishedAt: daysAgo(2, 11, 0),
      views: 980,
    },
    {
      title: "Global Leaders Convene for Climate Summit",
      titleHi: "जलवायु सम्मेलन के लिए वैश्विक नेता एकत्रित",
      slug: "global-leaders-climate-summit",
      excerpt: "Representatives from over 40 nations gathered to negotiate updated emissions targets.",
      excerptHi: "40 से अधिक देशों के प्रतिनिधि अद्यतन उत्सर्जन लक्ष्यों पर बातचीत के लिए एकत्रित हुए।",
      body: body([
        "Delegates from more than 40 countries opened talks this week on updated emissions targets, with several nations pushing for faster timelines.",
        "Negotiators are expected to spend the coming days working through disagreements over funding commitments for developing economies.",
      ]),
      bodyHi: body([
        "40 से अधिक देशों के प्रतिनिधिमंडलों ने इस सप्ताह अद्यतन उत्सर्जन लक्ष्यों पर वार्ता शुरू की, जिसमें कई देश तेज़ समयसीमा पर जोर दे रहे हैं।",
        "वार्ताकारों से अगले कुछ दिनों में विकासशील अर्थव्यवस्थाओं के लिए फंडिंग प्रतिबद्धताओं पर मतभेदों को सुलझाने की उम्मीद है।",
      ]),
      category: "World",
      tags: ["climate", "diplomacy"],
      publishedAt: daysAgo(1, 8, 30),
      views: 1540,
    },
    {
      title: "Regional Trade Talks Resume After Months of Delay",
      titleHi: "महीनों की देरी के बाद क्षेत्रीय व्यापार वार्ता फिर से शुरू",
      slug: "regional-trade-talks-resume",
      excerpt: "Negotiators from two major trade blocs are back at the table after a stalemate earlier this year.",
      excerptHi: "दो प्रमुख व्यापार गुटों के वार्ताकार इस वर्ष की शुरुआत में गतिरोध के बाद फिर से बातचीत की मेज पर लौटे हैं।",
      body: body([
        "Trade representatives resumed formal talks this week after months of delay, signaling renewed momentum toward a long-discussed regional agreement.",
        "Both sides described the initial session as constructive, though several sticking points from earlier rounds remain unresolved.",
      ]),
      bodyHi: body([
        "व्यापार प्रतिनिधियों ने महीनों की देरी के बाद इस सप्ताह औपचारिक वार्ता फिर से शुरू की, जो लंबे समय से चर्चा में रहे एक क्षेत्रीय समझौते की दिशा में नई गति का संकेत है।",
        "दोनों पक्षों ने पहले सत्र को रचनात्मक बताया, हालांकि पिछले दौर के कई मुद्दे अभी भी अनसुलझे हैं।",
      ]),
      category: "World",
      tags: ["trade", "economy"],
      publishedAt: daysAgo(3, 14, 45),
      views: 610,
    },
    {
      title: "Markets Rally as Inflation Data Comes In Below Forecast",
      titleHi: "मुद्रास्फीति के अनुमान से कम रहने पर बाजारों में तेज़ी",
      slug: "markets-rally-inflation-cools",
      excerpt: "Major indices climbed after new figures showed price growth slowing more than economists expected.",
      excerptHi: "नए आंकड़ों में मूल्य वृद्धि अर्थशास्त्रियों के अनुमान से अधिक तेज़ी से धीमी होने के बाद प्रमुख सूचकांकों में उछाल आया।",
      body: body([
        "Stock markets rallied Wednesday after fresh data showed inflation cooling faster than analysts had forecast.",
        "The news eased concerns about further rate hikes and lifted shares across most sectors, led by technology and consumer goods.",
      ]),
      bodyHi: body([
        "बुधवार को शेयर बाजारों में तेज़ी देखी गई, जब नए आंकड़ों में मुद्रास्फीति विश्लेषकों के अनुमान से तेज़ी से धीमी होती दिखी।",
        "इस खबर ने आगे दरों में बढ़ोतरी की चिंताओं को कम किया और अधिकांश क्षेत्रों में शेयरों को ऊपर उठाया, जिसमें प्रौद्योगिकी और उपभोक्ता वस्तुएं सबसे आगे रहीं।",
      ]),
      category: "Business",
      tags: ["markets", "economy"],
      publishedAt: daysAgo(0, 16, 5),
      views: 2210,
    },
    {
      title: "Local Startups Attract Record Funding This Quarter",
      titleHi: "स्थानीय स्टार्टअप्स ने इस तिमाही रिकॉर्ड फंडिंग आकर्षित की",
      slug: "local-startups-record-funding",
      excerpt: "Venture capital investment in early-stage companies hit a new high, led by fintech and logistics.",
      excerptHi: "शुरुआती चरण की कंपनियों में उद्यम पूंजी निवेश ने नया उच्च स्तर छुआ, जिसमें फिनटेक और लॉजिस्टिक्स सबसे आगे रहे।",
      body: body([
        "Early-stage startups in the region raised more funding this quarter than in any prior three-month period, according to a new industry report.",
        "Fintech and logistics companies accounted for the largest share of new investment, with several firms announcing seed rounds this month.",
      ]),
      bodyHi: body([
        "एक नई उद्योग रिपोर्ट के अनुसार, इस क्षेत्र के शुरुआती चरण के स्टार्टअप्स ने इस तिमाही में किसी भी पिछली तीन महीने की अवधि की तुलना में अधिक फंडिंग जुटाई।",
        "फिनटेक और लॉजिस्टिक्स कंपनियों का नए निवेश में सबसे बड़ा हिस्सा रहा, कई कंपनियों ने इस महीने सीड राउंड की घोषणा की।",
      ]),
      category: "Business",
      tags: ["startups", "funding"],
      publishedAt: daysAgo(4, 10, 20),
      views: 740,
    },
    {
      title: "Award-Winning Director Announces New Film Project",
      titleHi: "पुरस्कार विजेता निर्देशक ने नई फिल्म परियोजना की घोषणा की",
      slug: "director-announces-new-film-project",
      excerpt: "The filmmaker's next project is expected to begin production later this year.",
      excerptHi: "निर्देशक की अगली परियोजना का निर्माण इस वर्ष के अंत में शुरू होने की उम्मीद है।",
      body: body([
        "A director best known for a string of critically acclaimed films confirmed a new project is in early development, with production expected to begin later this year.",
        "Details on casting remain under wraps, though the studio described the film as a departure from the director's previous work.",
      ]),
      bodyHi: body([
        "कई प्रशंसित फिल्मों के लिए जाने जाने वाले एक निर्देशक ने पुष्टि की कि एक नई परियोजना शुरुआती विकास चरण में है, जिसका निर्माण इस वर्ष के अंत में शुरू होने की उम्मीद है।",
        "कास्टिंग का विवरण अभी गुप्त रखा गया है, हालांकि स्टूडियो ने इस फिल्म को निर्देशक के पिछले काम से अलग बताया है।",
      ]),
      category: "Entertainment",
      tags: ["film"],
      publishedAt: daysAgo(1, 12, 0),
      views: 1890,
    },
    {
      title: "Music Festival Lineup Revealed for This Year",
      titleHi: "इस वर्ष के संगीत महोत्सव की सूची जारी",
      slug: "music-festival-lineup-revealed",
      excerpt: "Organizers unveiled a packed schedule spanning three days and multiple genres.",
      excerptHi: "आयोजकों ने तीन दिनों और कई शैलियों में फैले एक भरे हुए कार्यक्रम का अनावरण किया।",
      body: body([
        "Festival organizers released this year's full lineup Thursday, featuring acts across genres over three days.",
        "Early ticket sales reportedly outpaced last year's numbers within the first hour of release.",
      ]),
      bodyHi: body([
        "महोत्सव आयोजकों ने गुरुवार को इस वर्ष की पूरी सूची जारी की, जिसमें तीन दिनों में विभिन्न शैलियों के कलाकार शामिल हैं।",
        "बताया जा रहा है कि रिलीज़ के पहले घंटे के भीतर ही शुरुआती टिकट बिक्री ने पिछले वर्ष के आंकड़ों को पार कर लिया।",
      ]),
      category: "Entertainment",
      tags: ["music", "festival"],
      isBreaking: true,
      publishedAt: daysAgo(0, 13, 40),
      views: 3050,
    },
    {
      title: "Home Team Clinches Championship Title",
      titleHi: "होम टीम ने चैंपियनशिप खिताब जीता",
      slug: "home-team-clinches-championship",
      excerpt: "A last-minute goal sealed the win in front of a sold-out crowd.",
      excerptHi: "खचाखच भरे स्टेडियम के सामने आखिरी मिनट के गोल ने जीत सुनिश्चित की।",
      body: body([
        "The home side secured the championship title Sunday with a dramatic late goal, sending the sold-out stadium into celebration.",
        "It's the club's first title in over a decade, capping a season marked by a strong second-half turnaround.",
      ]),
      bodyHi: body([
        "होम टीम ने रविवार को एक नाटकीय देर से किए गए गोल के साथ चैंपियनशिप खिताब सुरक्षित किया, जिससे खचाखच भरा स्टेडियम जश्न में डूब गया।",
        "यह क्लब का एक दशक से अधिक समय में पहला खिताब है, जो एक ऐसे सीज़न का समापन है जिसमें दूसरे हाफ में मजबूत वापसी देखी गई।",
      ]),
      category: "Sports",
      tags: ["football"],
      isBreaking: true,
      publishedAt: daysAgo(0, 19, 30),
      views: 4120,
    },
    {
      title: "Rising Star Signs Record Contract Extension",
      titleHi: "उभरते सितारे ने रिकॉर्ड अनुबंध विस्तार पर हस्ताक्षर किए",
      slug: "rising-star-signs-record-contract",
      excerpt: "The young athlete's new deal is reportedly the largest in the club's history.",
      excerptHi: "युवा खिलाड़ी का नया अनुबंध कथित तौर पर क्लब के इतिहास में सबसे बड़ा है।",
      body: body([
        "The 22-year-old signed a multi-year contract extension this week, reportedly the largest in the club's history.",
        "Coaches have credited the player's rapid development to an intense off-season training program.",
      ]),
      bodyHi: body([
        "22 वर्षीय खिलाड़ी ने इस सप्ताह एक बहु-वर्षीय अनुबंध विस्तार पर हस्ताक्षर किए, जो कथित तौर पर क्लब के इतिहास में सबसे बड़ा है।",
        "कोचों ने खिलाड़ी के तेज़ विकास का श्रेय एक गहन ऑफ-सीज़न प्रशिक्षण कार्यक्रम को दिया है।",
      ]),
      category: "Sports",
      tags: ["contracts"],
      publishedAt: daysAgo(2, 9, 50),
      views: 1320,
    },
    {
      title: "New Smartphone Line Unveiled With On-Device AI Features",
      titleHi: "ऑन-डिवाइस एआई फीचर्स के साथ नई स्मार्टफोन लाइन का अनावरण",
      slug: "new-smartphone-line-on-device-ai",
      excerpt: "The latest models emphasize on-device processing for privacy-focused AI tools.",
      excerptHi: "नवीनतम मॉडल गोपनीयता-केंद्रित एआई टूल्स के लिए ऑन-डिवाइस प्रोसेसिंग पर जोर देते हैं।",
      body: body([
        "A major manufacturer unveiled its newest smartphone lineup this week, headlined by a set of on-device AI features that don't require an internet connection.",
        "The company said the shift toward on-device processing was driven by user demand for faster response times and stronger privacy guarantees.",
      ]),
      bodyHi: body([
        "एक प्रमुख निर्माता ने इस सप्ताह अपनी नवीनतम स्मार्टफोन लाइनअप का अनावरण किया, जिसमें ऑन-डिवाइस एआई फीचर्स का एक सेट है जिसके लिए इंटरनेट कनेक्शन की आवश्यकता नहीं है।",
        "कंपनी ने कहा कि ऑन-डिवाइस प्रोसेसिंग की ओर बदलाव तेज़ प्रतिक्रिया समय और मजबूत गोपनीयता गारंटी की उपयोगकर्ता मांग से प्रेरित था।",
      ]),
      category: "Technology",
      tags: ["gadgets", "ai"],
      publishedAt: daysAgo(1, 17, 10),
      views: 2670,
    },
    {
      title: "Cybersecurity Firm Reports Sharp Rise in Phishing Attempts",
      titleHi: "साइबर सुरक्षा फर्म ने फिशिंग प्रयासों में तेज़ वृद्धि की रिपोर्ट दी",
      slug: "cybersecurity-firm-phishing-rise",
      excerpt: "Researchers say attackers are increasingly using AI-generated messages to appear more convincing.",
      excerptHi: "शोधकर्ताओं का कहना है कि हमलावर अधिक विश्वसनीय दिखने के लिए तेज़ी से एआई-जनित संदेशों का उपयोग कर रहे हैं।",
      body: body([
        "A cybersecurity firm's latest report found a sharp increase in phishing attempts over the past quarter, with researchers pointing to more convincing, AI-generated messages as a key factor.",
        "The firm recommends organizations update employee training and enable multi-factor authentication wherever possible.",
      ]),
      bodyHi: body([
        "एक साइबर सुरक्षा फर्म की नवीनतम रिपोर्ट में पिछली तिमाही में फिशिंग प्रयासों में तेज़ वृद्धि पाई गई, शोधकर्ताओं ने इसका एक प्रमुख कारण अधिक विश्वसनीय, एआई-जनित संदेशों को बताया।",
        "फर्म ने संगठनों को कर्मचारी प्रशिक्षण अपडेट करने और जहां भी संभव हो मल्टी-फैक्टर प्रमाणीकरण सक्षम करने की सलाह दी है।",
      ]),
      category: "Technology",
      tags: ["security"],
      publishedAt: daysAgo(3, 15, 25),
      views: 890,
    },
  ];

  for (const a of demoArticles) {
    const fields = {
      title: a.title,
      titleHi: a.titleHi,
      excerpt: a.excerpt,
      excerptHi: a.excerptHi,
      body: a.body,
      bodyHi: a.bodyHi,
      coverImageUrl: localImage(categories[a.category].slug),
      categoryId: categories[a.category].id,
      tags: a.tags,
      isBreaking: !!a.isBreaking,
      isFeatured: !!a.isFeatured,
      published: true,
      publishedAt: a.publishedAt,
    };

    await prisma.article.upsert({
      where: { slug: a.slug },
      // Demo articles are meant to always match this script, so re-running
      // `db:seed` re-syncs them (fixes stale data like old image URLs)
      // instead of silently leaving whatever's already in the database.
      // `views` is deliberately left out of the sync so real click-throughs
      // from testing the site aren't reset back to the seed baseline.
      update: fields,
      create: { slug: a.slug, views: a.views, ...fields },
    });
  }

  console.log(
    `Admin account ready for username "${username}". Seeded ${categoryDefs.length} categories and ${demoArticles.length} demo articles (with Hindi translations).`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
