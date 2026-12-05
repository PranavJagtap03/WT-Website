import uploadedLogo from "./assets/genius-champs-logo.png";

export type PageKey =
  | "home"
  | "about"
  | "programs"
  | "faculty"
  | "admission"
  | "gallery"
  | "contact";

export interface BranchInfo {
  id: "Bharti Vidyapeeth" | "Ambegaon";
  name: string;
  displayLabel: string;
  shortName: string;
  address: string;
  phones: string[];
  whatsapp: string;
  mapLat: number;
  mapLng: number;
  mapLink: string;
  mapEmbedUrl?: string;
}

export const SCHOOL_EMAIL = "edukidsgcps@gmail.com";
export const POLICY_LAST_UPDATED = "4 November 2026";
export const PRIVACY_POLICY_VERSION = POLICY_LAST_UPDATED;

export const content = {
  brand: {
    organization: "Edukids Foundation's",
    name: "Genius Champ's Pre-School",
    monogram: "GC",
    city: "Pune",
    tagline: "Enlight your future",
    logo: uploadedLogo,
    useUploadedLogo: true,
    admissions: "Admissions Open",
    enquire: "Enquire Now",
  },
  navigation: [
    { key: "home", label: "Home", path: "/" },
    { key: "about", label: "About Us", path: "/about" },
    { key: "programs", label: "Programs", path: "/programs" },
    { key: "faculty", label: "Faculty", path: "/faculty" },
    { key: "admission", label: "Admission", path: "/admission" },
    { key: "gallery", label: "Gallery", path: "/gallery" },
    { key: "contact", label: "Contact & Branches", path: "/contact" },
  ] as { key: PageKey; label: string; path: string }[],
  common: {
    primaryNavigation: "Primary navigation",
    learnMore: "Learn more",
    explorePrograms: "Explore Programs",
    call: "Call",
    directions: "Get Directions",
    close: "Close",
    previous: "Previous",
    next: "Next",
    play: "Play video",
    menu: "Open menu",
    backToTop: "Back to top",
    submit: "Send Enquiry",
    success: "Thank you! Your enquiry has been received. Our team will contact you soon.",
    requiredError: "Please enter your name.",
    phoneError: "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.",
    branchError: "Please select a branch.",
    imageNote: "Image placeholder",
  },
  hero: {
    slides: [
      {
        eyebrow: "Learning • Love • Values",
        title: "Welcome to Genius Champ's Pre-School, Pune",
        text: "Enlight your future",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230928/pczv1wjdnccg8al4jeya.webp",
        alt: "Preschool children wearing handmade pumpkin, tomato, and carrot costume cutouts for Republic Day",
        demo: false,
      },
      {
        eyebrow: "Little Geniuses, Future Champs.",
        title: "Welcome to Genius Champ's Pre-School, Pune",
        text: "Founded with a vision to nurture young minds with love, learning, and values, Genius Champ's Pre-School is a vibrant and child-centric pre-school in Pune",
        secondText:
          "A loving pre-school where learning is fun and values are first. We nurture little geniuses into future champs through play, activities, and moral education. Admissions Open!",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231044/xlgk43fhbrswg3busdfa.webp",
        alt: "Children holding tricolour Indian flags with festive backdrop",
        demo: false,
      },
      {
        eyebrow: "Imagine • Make • Discover",
        title: "Play, Create, Grow",
        text: "Every day is a new little adventure filled with color, curiosity, and friendship.",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230930/hboealzpjyjzb8ufineu.webp",
        alt: "Children in traffic light, sun, water drop, and yellow circle fancy dress",
        demo: false,
      },
      {
        eyebrow: "Warm • Safe • Happy",
        title: "A Nurturing Second Home",
        text: "A caring space for little ones to explore, play, learn, and feel completely at ease.",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230914/smdxaldf6ujcqojyqtqn.webp",
        alt: "Toddlers focused on building colorful gears and alphabet interlocking blocks",
        demo: false,
      },
    ],
  },
  highlights: {
    eyebrow: "Moments of Joy",
    title: "Vibrant Campus Life Highlights",
    intro: "Peek inside our everyday adventures in learning, creativity, celebration, and friendship.",
    items: [
      {
        title: "Creative Art Sessions",
        tag: "Art & Craft",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230903/xfdhrmhyqlje0afrwrdm.webp",
        alt: "Kids gathered around pink activity table showcasing art worksheets",
      },
      {
        title: "Colour Day Joy",
        tag: "Theme Learning",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231009/wee1o1i4suu3vzycfimr.webp",
        alt: "Students posing proudly with giant painted brinjal and purple items",
      },
      {
        title: "Annual Day Celebrations",
        tag: "Grand Celebrations",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230882/jvgilabyjhudqwm8jwgh.webp",
        alt: "All faculty teachers in traditional sarees assembled on grand auditorium stage for Annual Day",
      },
      {
        title: "Hands-on Discovery",
        tag: "Play & Learn",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230914/smdxaldf6ujcqojyqtqn.webp",
        alt: "Toddlers focused on building colorful gears and alphabet interlocking blocks",
      },
    ],
  },
  special: {
    eyebrow: "Why choose us",
    title: "Why families trust Genius Champ's",
    pageTitle: "What Makes Us Special",
    items: [
      { title: "Play-based & activity-based learning", image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231054/h9ocdbzaqznssed2fjoy.webp", alt: "Students proudly displaying drawing competition artwork" },
      { title: "Safe, hygienic, and loving environment", image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231037/gwb0u6plzyaf7jkkopo6.webp", alt: "Smiling little preschooler in vibrant carrot costume" },
      { title: "Festival celebrations to connect with culture", image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230910/l0c3e0mza2sxqjjrprxe.webp", alt: "Preschool children celebrating Raksha Bandhan" },
      { title: "Focus on communication, creativity, and confidence", image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230914/xx637f5jwwmfjhpgot4c.webp", alt: "Children posing joyfully in fancy dress costumes" },
      { title: "Experienced and caring teachers", image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231038/se52dgkc1t2mgblnupc4.webp", alt: "Teacher presenting student achievement trophy" },
    ],
  },
  values: {
    eyebrow: "Growing good humans",
    title: "Our Values",
    subtitle: "Eleven little letters. Eleven lifelong strengths.",
    items: [
      { letter: "G", value: "Gratitude", line: "We notice and appreciate every kindness." },
      { letter: "E", value: "Empathy & Ethics", line: "We learn to understand and do what is right." },
      { letter: "N", value: "Nurture with Love", line: "We help every child bloom in their own way." },
      { letter: "I", value: "Integrity", line: "We choose honesty even when no one is watching." },
      { letter: "U", value: "Unity in Diversity", line: "We celebrate what makes every friend special." },
      { letter: "S", value: "Sharing & Caring", line: "We discover that joy grows when shared." },
      { letter: "C", value: "Confidence", line: "We encourage every little voice to be heard." },
      { letter: "H", value: "Honesty", line: "We speak the truth with courage and kindness." },
      { letter: "A", value: "Active Learning", line: "We learn best by doing, moving, and exploring." },
      { letter: "M", value: "Moral Strength", line: "We build strong hearts as well as bright minds." },
      { letter: "P", value: "Positive Attitude", line: "We greet every challenge with a hopeful smile." },
    ],
  },
  video: {
    eyebrow: "Watch Our Little Champs",
    title: "Joyful Learning & Little Voices in Action",
    videoSrc: "https://res.cloudinary.com/oct7smbk/video/upload/v1796231014/w6omtxlld327pyiclug4.mp4",
    poster: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231010/tjmjwc6m1kydgpmerjmn.webp",
    image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231010/tjmjwc6m1kydgpmerjmn.webp",
    caption: "Republic Day Patriotic Presentation & Celebration at Genius Champ's",
  },
  programs: {
    eyebrow: "Programs for every stage",
    title: "Learning That's Full of Life",
    intro: "Purposeful play, warm guidance, and joyful discovery at every age.",
    items: [
      {
        name: "Play Group",
        age: "3–4 years",
        description: "Gentle first steps into play, routines, friendship, and sensory discovery.",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230928/dhopoxlpvh0xwso09qg4.webp",
        color: "blue",
      },
      {
        name: "Nursery",
        age: "4–5 years",
        description: "Language, movement, creativity, and early concepts through lively activities.",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231051/mdpo4lbssd9bsa4itm8a.webp",
        color: "yellow",
      },
      {
        name: "Junior KG",
        age: "5–6 years",
        description: "Curious thinking, communication, pre-literacy, and confidence-building experiences.",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230913/knrdv8cz2mypks3xvldk.webp",
        color: "coral",
      },
      {
        name: "Senior KG",
        age: "6–7 years",
        description: "School readiness with strong foundations, independence, values, and joyful learning.",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230903/jj0fwwo7guw0sg7wd7gr.webp",
        color: "green",
      },
    ],
    detailTitle: "A happy path for every little learner",
    methodsTitle: "How We Teach",
    methods: ["Story-led learning", "Hands-on discovery", "Music and movement", "Theme-based activities", "Outdoor exploration", "Positive reinforcement"],
    showMethods: false,
    learningTitle: "What Children Learn",
    learning: [
      "Early language & vocabulary",
      "Pre-math & counting concepts",
      "Creative art & craft",
      "Rhymes, music & movement",
      "Motor skills & active play",
      "Social sharing & cooperation",
    ],
    showLearning: false,
    facilitiesTitle: "Facilities",
    facilities: ["Bright classrooms", "Activity corners", "Play area", "Child-safe furniture", "Learning resources"],
    showFacilities: false,
    languagesTitle: "Languages We Explore",
    languages: ["English", "Marathi", "Hindi"],
    showLanguages: false,
  },
  teachingLearning: {
    show: false,
    eyebrow: "Our Educational Philosophy",
    title: "Teaching and Learning",
    intro:
      "At Genius Champ's Preschool, we believe every child is a natural learner full of curiosity and imagination. Our child-centred approach makes early learning joyful, meaningful, and suited to each child's stage of growth.",
    approachTitle: "Play-Based & Child-Centred Approach",
    approachText:
      "Children learn best by doing. Our play-based approach combines fun with learning through stories, music, art, games, movement, and hands-on activities. These activities help children develop language, early reading and maths skills, creativity, problem-solving, and social skills while building confidence and enjoying the learning process.",
    guidanceTitle: "Thoughtful Teacher Guidance",
    guidanceText:
      "We plan activities based on children’s interests and learning needs. These activities encourage children to ask questions, share ideas, work together, and solve problems independently. Teachers guide and support each child through questions, demonstrations, encouragement, and personal attention.",
    focusTitle: "Our Learning Focus",
    focusItems: [
      "Developing communication and vocabulary",
      "Building early reading, writing, and mathematical skills",
      "Encouraging creativity through art, music, drama, and imaginative play",
      "Promoting physical development through indoor and outdoor activities",
      "Nurturing confidence, independence, kindness, and cooperation",
      "Helping children understand values, routines, and responsibility",
      "Providing opportunities for exploration, discovery, and problem-solving",
    ],
    environment:
      "We create a warm, safe, and welcoming environment where every child feels valued and respected. Our aim is to prepare children for school while helping them develop a lifelong love for learning.",
    motto:
      "At Genius Champ's Preschool, learning is not limited to books and classrooms. It happens everywhere, through every experience, interaction, and joyful discovery.",
  },
  visionMission: {
    visionTitle: "Our Vision",
    vision:
      "To create a nurturing, joyful, and value-based foundation where every child is recognized as a genius and empowered to become a confident, kind, and capable champ for life. We aspire to be a joyful pre-school where culture, character, and curiosity grow together.",
    missionTitle: "Our Mission",
    mission: [
      "To provide a safe, loving, and stimulating environment that feels like a second home.",
      "To impart early education through play, activity, and experiential learning, not just books.",
      "To instill strong moral values — honesty, respect, sharing, gratitude, and empathy — from the very beginning.",
      "To develop communication, creativity, confidence, and curiosity in every child.",
      "To partner with parents in shaping a happy and responsible future generation.",
    ],
  },
  promise: {
    eyebrow: "From our hearts to yours",
    title: "Our Promise to Parents",
    text:
      "At Genius Champ's, your child will not only learn to read and write, but will also learn to respect, to share, to say thank you, and to smile with confidence. We build good students, but first, we build good humans.",
  },
  counters: [
    { value: 2020, prefix: "Since ", suffix: "", label: "Nurturing young minds", demo: false, show: true },
    { value: 2, prefix: "", suffix: " Branches", label: "Across Pune", demo: false, show: true },
    { value: 500, prefix: "", suffix: "+ Happy Children", label: "And growing", demo: true, show: false },
    { value: 25, prefix: "", suffix: "+ Caring Teachers", label: "Cheering every child", demo: true, show: false },
  ],
  founders: {
    eyebrow: "Leadership & Vision",
    title: "Principal’s Message",
    paragraphs: [
      "Welcome to Genius Champ's Preschool, a joyful place where young minds begin their journey of learning, discovery, and growth.",
      "The early years are precious and lay the foundation for a child's future. We believe every child is unique and full of potential, and strive to provide a safe, caring, and stimulating environment where they learn through play, exploration, creativity, and joyful experiences. Our dedicated teachers nurture confidence, communication, kindness, and strong values, while partnering with parents to help every child grow into a happy, compassionate, and responsible individual.",
      "Thank you for placing your trust in Genius Champ's Preschool. We look forward to sharing this wonderful learning journey with your child.",
    ],
    closing: "Warm regards,",
    names: "Mrs. Suvarna Bande & Mrs. Kaveri Shinde",
    role: "Founders",
    image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231037/k5ox6d1xgz5udt5apkqx.webp",
  },
  activities: {
    show: false,
    title: "Happy Days, Busy Hands",
    items: ["Art & Craft", "Music", "Dance", "Storytelling", "Yoga", "Festival Celebrations"],
    eyebrow: "Holistic Development",
    sectionTitle: "Activities in Preschool",
    intro:
      "At Genius Champ's Preschool, we believe children learn best through fun activities, exploration, and play. Our activities support their physical, intellectual, social, emotional, creative, and language development.",
    pillars: [
      {
        title: "Storytelling & Language",
        icon: "book",
        color: "coral",
        description:
          "Stories, rhymes, conversations, puppets, show-and-tell, and role play to build rich vocabulary, active listening skills, and speaking confidence.",
      },
      {
        title: "Art & Craft",
        icon: "palette",
        color: "yellow",
        description:
          "Drawing, colouring, painting, clay modelling, collage, printing, and craft activities that foster imagination and fine-motor control.",
      },
      {
        title: "Music & Movement",
        icon: "music",
        color: "sky",
        description:
          "Singing, dancing, action songs, rhythmic exercises, and simple instruments to develop physical coordination, expression, and pure joy.",
      },
      {
        title: "Sensory Play",
        icon: "sparkle",
        color: "green",
        description:
          "Water play, play dough, varied textures, sorting, pouring, and sensory trays that inspire children to explore through touch, sight, sound, and movement.",
      },
      {
        title: "Early Literacy & Numeracy",
        icon: "puzzle",
        color: "orange",
        description:
          "Alphabet games, phonics activities, counting, matching, shape recognition, patterns, and size-based concepts in a playful format.",
      },
      {
        title: "Building & Constructive Play",
        icon: "blocks",
        color: "blue",
        description:
          "Blocks, loose parts, puzzles, and construction materials that spark spatial thinking, problem-solving, and team collaboration.",
      },
      {
        title: "Outdoor & Nature Play",
        icon: "sun",
        color: "green",
        description:
          "Running, balancing, climbing, obstacle courses, ball games, gardening, nature walks, and sand play to support physical fitness and curiosity.",
      },
      {
        title: "Science & Discovery",
        icon: "compass",
        color: "purple",
        description:
          "Simple safe experiments, observing plants and insects, exploring materials, and discussing the fascinating world all around us.",
      },
      {
        title: "Celebrations & Special Days",
        icon: "heart",
        color: "pink",
        description:
          "Festivals, theme days, community activities, cultural programmes, and special assemblies helping little ones appreciate traditions and togetherness.",
      },
    ],
    learningMotto: {
      title: "Learning Through Every Activity",
      text:
        "Each activity is designed to be fun while developing essential life skills. Art supports fine-motor control, music encourages rhythm and coordination, outdoor play strengthens physical development, and dramatic play promotes communication and cooperation. We encourage children to ask questions, make choices, collaborate, and express their ideas freely to grow into joyful, confident lifelong learners.",
    },
  },
  eventsCelebrations: {
    show: false,
    eyebrow: "Tradition & Community",
    title: "Events and Celebrations",
    intro:
      "At Genius Champ's Preschool, events and celebrations are an important part of learning. They help children understand cultures, traditions, kindness, and teamwork. Through stories, music, dance, art, and dress-up, children enjoy festivals and learn their meaning in a fun and inclusive way.",
    categories: [
      {
        title: "National Celebrations",
        tag: "Patriotism & Unity",
        color: "coral",
        items: ["Independence Day", "Republic Day", "Children’s Day"],
      },
      {
        title: "Cultural & Religious Festivals",
        tag: "Tradition & Heritage",
        color: "yellow",
        items: ["Diwali", "Dussehra", "Christmas", "Holi", "Janmashtami", "Ganesh Chaturthi"],
      },
      {
        title: "Special School Events",
        tag: "Milestones & Fun",
        color: "sky",
        items: ["Annual Day", "Sports Day", "Graduation Day", "Fancy Dress Day", "Colour Day"],
      },
      {
        title: "Awareness & Nature Days",
        tag: "Values & Care",
        color: "green",
        items: ["Plantation Day", "International Yoga Day", "Health & Hygiene Day"],
      },
      {
        title: "Family & Parent Events",
        tag: "Togetherness",
        color: "purple",
        items: ["Parent-Child Activities", "Family Picnics", "Cultural Programmes", "Parent-Teacher Interactions"],
      },
    ],
    learningPoints: [
      "Storytelling and discussions exploring the meaning and values of each celebration.",
      "Singing, dancing, role play, and expressive cultural performances.",
      "Making festival greeting cards, decorations, rangoli, diyas, masks, and crafts.",
      "Wearing colorful traditional or theme-based costumes with pride.",
      "Sharing family traditions, cultural songs, stories, and healthy festive snacks.",
      "Practicing sharing, teamwork, mutual respect, and empathy with peers.",
    ],
    valuesNote:
      "Our celebrations are planned with care so every child feels included and comfortable. We focus on the heartwarming values behind each occasion—love, friendship, gratitude, respect, peace, and togetherness—turning every event into a lasting memory of happiness, creativity, and belonging.",
  },
  journey: {
    eyebrow: "Simple and friendly",
    title: "Take the First Big Step",
    steps: [
      { number: "01", title: "Send an enquiry", text: "Tell us a little about your child." },
      { number: "02", title: "Visit our school", text: "Meet our team and explore the spaces." },
      { number: "03", title: "Choose a program", text: "Find the right stage and schedule." },
      { number: "04", title: "Begin the adventure", text: "Welcome to the Genius Champ's family!" },
    ],
  },
  // PERMANENT: School requirement. Kept permanently visible with temporary
  // starter feedback until the school provides updated reviews. DO NOT HIDE.
  testimonials: {
    show: true,
    showQuotes: true,
    eyebrow: "Kind words",
    title: "Loved by Little Champs & Their Families",
    subtitle: "Watch real parents share their joyful journey with Genius Champ's Pre-School, and read reflections from our preschool family.",
    videos: [
      {
        id: "parent-video-1",
        title: "A Nurturing Second Home for Our Child",
        quote: "The teachers are so affectionate and attentive. Our child has developed immense confidence and joy in learning.",
        parent: "Parent of a Little Champ",
        branch: "Bharti Vidyapeeth Campus",
        videoSrc: "https://res.cloudinary.com/oct7smbk/video/upload/v1796230938/cugszaqdvqchokp8maxm.mp4",
        poster: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230933/mjo6jzk3mtbwoottnnkv.webp",
        ready: true,
      },
      {
        id: "parent-video-2",
        title: "Parent Video - Ambegaon Campus (Available Soon)",
        quote: "",
        parent: "Parent of a Jr KG Champ",
        branch: "Ambegaon Campus",
        videoSrc: "/media/parent-2.mp4",
        poster: null,
        ready: false, // Slot reserved for Parent-2 video
      },
      {
        id: "parent-video-3",
        title: "Parent Video - Bharti Vidyapeeth Campus (Available Soon)",
        quote: "",
        parent: "Parent of a Play Group Champ",
        branch: "Bharti Vidyapeeth Campus",
        videoSrc: "/media/parent-3.mp4",
        poster: null,
        ready: false, // Slot reserved for Parent-3 video
      },
    ],
    items: [
      { quote: "My child looks forward to school every morning. The teachers are warm, patient, and wonderfully encouraging.", name: "Parent of a Nursery child" },
      { quote: "We have seen such a beautiful change in confidence and communication. It truly feels like a second home.", name: "Parent of a Junior KG child" },
      { quote: "The activities, celebrations, and focus on values make learning meaningful and joyful for our child.", name: "Parent of a Senior KG child" },
      { quote: "A caring team, clean environment, and thoughtful learning plan. We are very happy with our choice.", name: "Parent of a Play Group child" },
    ],
  },
  about: {
    eyebrow: "Our story",
    title: "A joyful beginning, built with love",
    intro: "Welcome to Genius Champ's Pre-School, Pune",
    exactIntro:
      "Founded with a vision to nurture young minds with love, learning, and values, Genius Champ's Pre-School is a vibrant and child-centric pre-school in Pune",
    story:
      "Started in 2020 by Mrs. Suvarna Bande and Mrs. Kaveri Shinde, with a vision to nurture young minds with love, learning and values",
    image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230916/a1vovznayhknthedrgu8.webp",
  },
  // PERMANENT: School requirement. Kept permanently visible with the 3 teaching
  // team activity cards as instructed by the school. DO NOT HIDE.
  faculty: {
    showMembers: true,
    showStats: false,
    eyebrow: "Our Loving Educators",
    title: "Meet Our Dedicated Faculty",
    intro:
      "At Genius Champ's Preschool, our teachers are more than educators—they are caring mentors, storytellers, and guides who create a warm, encouraging environment where every child feels respected, supported, and happy to learn.",
    leadershipTitle: "School Leadership & Founders",
    leadership: [
      {
        name: "Mrs. Suvarna Bande",
        role: "Founder",
        qualifications: "M.A., B.Ed. (Early Childhood Care & Education)",
        showQualifications: false,
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231038/xds6jegu44aurkqocsiq.webp",
        message:
          "To our dear parents and little champs: Every child is unique, capable, and full of limitless potential. Our mission is to nurture curiosity and self-belief in a safe, loving atmosphere so every young mind can shine.",
        showMessage: false,
      },
      {
        name: "Mrs. Kaveri Shinde",
        role: "Founder",
        qualifications: "M.Sc., D.E.C.Ed. (Child Development & Pedagogy)",
        showQualifications: false,
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230922/zqchjca3ek0zrkpjivkn.webp",
        message:
          "To our preschool family: Early childhood education combines playful discovery with heartfelt values. Together with families, we lay strong foundations for lifelong happiness, kindness, and learning.",
        showMessage: false,
      },
    ],
    teamIntro:
      "Our passionate teaching team across our Bharti Vidyapeeth (Katraj) and Ambegaon branches are caring educators dedicated to nurturing each child with love, learning, and values.",
    members: [
      {
        name: "Pre-Primary Educators",
        role: "Playgroup & Nursery Facilitators",
        experience: "Specialized in Play-Based Learning",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230933/lxtmpxb6toft6hnrhjsn.webp",
        message:
          "We spark wonder through sensory play, storytelling, and songs, ensuring little ones transition smoothly and joyfully into their very first school experience.",
      },
      {
        name: "Kindergarten Teachers",
        role: "Junior KG & Senior KG Mentors",
        experience: "Focus on Phonics, Numeracy & School Readiness",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796231054/twrwkt2jx8v5bnuq9e4e.webp",
        message:
          "Through interactive games and hands-on activities, we build language confidence, foundational maths, and independent problem-solving skills with patience and care.",
      },
      {
        name: "Activity & Creative Instructors",
        role: "Art, Music & Movement Coaches",
        experience: "Creative Expression & Motor Development",
        image: "https://res.cloudinary.com/oct7smbk/image/upload/v1796230882/jvgilabyjhudqwm8jwgh.webp",
        message:
          "We encourage every child to express their boundless imagination through art, rhythm, yoga, and celebration, building physical coordination and joy.",
      },
    ],
    valuesPillarsTitle: "What Guides Our Teachers",
    valuesPillars: [
      {
        title: "Child-Centred Attention",
        desc: "Individual observation and personal encouragement tailored to every child's stage of development.",
      },
      {
        title: "Emotional Warmth & Safety",
        desc: "Creating an atmosphere where children feel deeply loved, secure, and confident to ask questions.",
      },
      {
        title: "Values & Kindness",
        desc: "Instilling timeless morals of respect, sharing, empathy, and gratitude through daily examples.",
      },
      {
        title: "Partnership with Parents",
        desc: "Transparent, regular communication keeping parents connected to every milestone of their child.",
      },
    ],
  },
  admission: {
    eyebrow: "Join our family",
    title: "A bright beginning starts here",
    year: "Academic Year 2026–27",
    intro: "We would love to welcome your little champ. Follow these simple steps to begin.",
    processTitle: "Admission Process",
    criteriaTitle: "Age Criteria",
    documentsTitle: "Documents Required",
    documents: ["5 passport size photos", "Birth certificate (photocopy)"],
    feesTitle: "Fee Structure",
    fees: "Please contact the school for the fee structure",
    faqTitle: "Frequently Asked Questions",
    faqs: [
      { q: "When do admissions begin?", a: "Admissions are offered subject to seat availability. Please send an enquiry or call your preferred branch for current details." },
      { q: "Can we visit the school before applying?", a: "Yes. We encourage families to schedule a visit, meet the team, and experience the learning environment." },
      { q: "Is transport available?", a: "Transport information may vary by branch. Please contact the school for routes and availability.", show: false },
      { q: "What is the student-teacher ratio?", a: "The ratio may vary by program and branch. Our team can share the latest classroom details during your visit.", show: false },
    ],
  },
  gallery: {
    eyebrow: "Colorful moments",
    title: "Life at Genius Champ's",
    intro: "A peek into days filled with discovery, friendship, movement, and smiles.",
    all: "All",
    categories: ["Classrooms", "Playground", "Art & Craft", "Events", "Celebrations", "Field Trips"],
  },
  branches: {
    eyebrow: "Find us near you",
    title: "Two happy places in Pune",
    previewTitle: "Our Branches",
    items: [
      {
        id: "Bharti Vidyapeeth",
        name: "Bharti Vidyapeeth Branch",
        displayLabel: "Bharti Vidyapeeth (Katraj)",
        shortName: "Bharti Vidyapeeth (Katraj)",
        address: "Shri Bunglow, Sr. No.33/6/1, Near Icchha Purti Ganesh Temple, Bharti Vidyapeeth, Pune-411046.",
        phones: ["7841066129", "7841066125"],
        whatsapp: "7841066129",
        mapLat: 18.4556118,
        mapLng: 73.8495407,
        mapLink: "https://www.google.com/maps/place/Genius+Champ's+Pre+School+N+Day+care/@18.4556678,73.8489422,998m/data=!3m1!1e3!4m6!3m5!1s0x3bc2eb29906b3245:0x9a435c61022a6015!8m2!3d18.4556118!4d73.8495407!16s%2Fg%2F11rr8yq0vh",
        mapEmbedUrl: "",
      },
      {
        id: "Ambegaon",
        name: "Ambegaon Branch",
        displayLabel: "Ambegaon",
        shortName: "Ambegaon",
        address: "Sairaj Plaza, Beside Swad Hotel, Datta Nagar Road, Ambegaon, Pune-411046.",
        phones: ["7841066129", "7841066125"],
        whatsapp: "7841066129",
        mapLat: 18.4459957,
        mapLng: 73.8488656,
        mapLink: "https://www.google.com/maps/place/Genius+Champ's+Pre-School/@18.4459957,73.8488656,836m/data=!3m1!1e3!4m6!3m5!1s0x3bc2ebf762fdab3f:0x6be75e6b1b6fcf8b!8m2!3d18.4459957!4d73.8488656!16s%2Fg%2F11vwmwnqk9",
        mapEmbedUrl: "",
      },
    ] as BranchInfo[],
    phones: ["7841066129", "7841066125"],
    // WhatsApp = branch contact number. Change here if a branch gets its own number.
    mainWhatsapp: "7841066129",
  },
  contact: {
    eyebrow: "Let's talk",
    title: "We'd love to hear from you",
    intro: "Ask a question, plan a school visit, or begin your child's admission journey.",
    formTitle: "Send us an enquiry",
    detailsTitle: "Contact our friendly team",
    emailLabel: "Email",
    email: SCHOOL_EMAIL,
    whatsapp: "Chat on WhatsApp",
  },
  form: {
    name: "Parent / Guardian Name",
    phone: "10-digit Phone Number",
    email: "Email Address",
    age: "Child's Age",
    branch: "Preferred Branch",
    message: "How can we help?",
    selectBranch: "Select a branch",
    namePlaceholder: "Your name",
    phonePlaceholder: "9876543210",
    emailPlaceholder: "name@example.com",
    agePlaceholder: "e.g. 3 years",
    messagePlaceholder: "Tell us what you would like to know",
  },
  privacy: {
    title: "Privacy Policy",
    eyebrow: "Your Trust & Transparency",
    lastUpdated: POLICY_LAST_UPDATED,
    sections: [
      {
        title: "Who We Are",
        items: [
          "Edukids Foundation's Genius Champ's Pre-School, Pune operates early childhood education campuses in Pune.",
          "Campuses:",
          "• Bharti Vidyapeeth (Katraj): Shri Bunglow, Sr. No.33/6/1, Near Icchha Purti Ganesh Temple, Bharti Vidyapeeth, Pune-411046. Phone: 7841066129 / 7841066125",
          "• Ambegaon: Sairaj Plaza, Beside Swad Hotel, Datta Nagar Road, Ambegaon, Pune-411046. Phone: 7841066129 / 7841066125",
          `School Email: ${SCHOOL_EMAIL}`,
        ],
      },
      {
        title: "What We Collect",
        items: [
          "• Enquiry & Contact Forms: Parent / guardian name, 10-digit mobile number, preferred branch, child's age (if asked), and your message.",
          "• Admission Form: Child's name, date of birth, gender, class applied for, parents' names, residential address, and phone number.",
          "• User Accounts: Name, email, phone number, and branch (for staff accounts).",
        ],
      },
      {
        title: "Why We Collect It",
        items: [
          "We collect this information to answer enquiries, process admissions, contact parents, and run school administration.",
        ],
      },
      {
        title: "Who Can See It",
        items: [
          "Only the principal, and staff of the relevant branch after login, can access your information.",
          "We do not sell data or use it for advertising.",
        ],
      },
      {
        title: "Where It Is Stored",
        items: [
          "Your data is stored with Google Firebase (Cloud Firestore and Authentication).",
          "Videos hosted with Cloudinary, embedded videos from YouTube or Vimeo, and maps from Google load only on the pages that use them.",
        ],
      },
      {
        title: "Children's Information",
        items: [
          "The admission form is filled in by a parent or guardian.",
          "Photos and videos showing children are published only with parents' permission.",
        ],
      },
      {
        title: "Your Choices",
        items: [
          `Contact us by email at ${SCHOOL_EMAIL} or by phone at 7841066129 / 7841066125 to correct or delete your or your child's details.`,
        ],
      },
      {
        title: "Cookies",
        items: [
          "We do not use advertising or analytics cookies. Login uses your browser's session storage. Google reCAPTCHA, Google Maps and embedded videos from YouTube or Vimeo may set their own cookies when they load.",
          "This site is protected by reCAPTCHA and the Google Privacy Policy and Terms of Service apply.",
        ],
      },
    ],
  },
  footer: {
    description: "A playful, loving, and value-based foundation for Pune's little geniuses and future champs.",
    quickLinks: "Quick Links",
    visitUs: "Visit Us",
    callUs: "Call Us",
    copyright: "© Genius Champ's Pre-School",
    madeWith: "Growing bright minds with love, learning, and values.",
  },};
