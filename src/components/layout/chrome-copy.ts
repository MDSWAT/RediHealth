import type { Lang } from "@/lib/i18n/translations";

/**
 * Accessible names for the site chrome (landmarks and the home link).
 * Screen readers announce these, so they follow the page language like visible text does.
 */
export type ChromeCopy = {
  /** Name of the main navigation landmark (desktop bar and phone menu; only one is shown at a time). */
  primaryNav: string;
  /** Name of the footer navigation landmark. */
  footerNav: string;
  /** Accessible name of the logo link; starts with the visible brand name. */
  homeLink: string;
  /**
   * Phone-width 112 bar: a short question that reads as one line with the call button
   * next to it ("Urgență? Sună la 112"). From 768px up the bar shows the full sentence.
   */
  emergencyQuestion: string;
  /** Compact phone-width emergency call label so the 112 strip stays single-line up to 126% scale. */
  call112Short: string;
  /** Short visible label next to the header menu icon on phones/tablets. */
  menuWord: string;
  /** Short visible label shown when the phone/tablet menu is open. */
  closeWord: string;
  /** Short single-word Home label for compact mobile utility tiles. */
  homeShort: string;
  /** Featured live video doctor CTA inside the mobile menu. */
  liveDoctor: string;
  liveDoctorSub: string;
  /** Featured AI assistant CTA subtitle inside the mobile menu. */
  aiAssistantSub: string;
  /** Short one-line subtitles for the desktop "More tools" dropdown. */
  medicineSub: string;
  mediatorSub: string;
  newsSub: string;
  /** Collapsible settings and account label inside the mobile menu. */
  moreOptions: string;
  /** Progressive-disclosure trigger in the desktop navigation bar. */
  moreTools: string;
  /** Progressive-disclosure row inside the mobile menu for secondary destinations. */
  moreToolsAndNews: string;
  /** Label and subtitle for /health-assistant (doctor and papers guide). */
  doctorAndPapers: string;
  doctorAndPapersSub: string;
  /** Short subtitle for /get-help (ask a person). */
  askPersonSub: string;
  /** Streamlined three-column footer headings. */
  footerCareHeading: string;
  footerLearnHeading: string;
  footerAboutHeading: string;
};

export const chromeCopy: Record<Lang, ChromeCopy> = {
  ru: {
    primaryNav: "Основная навигация",
    footerNav: "Навигация в нижнем колонтитуле",
    homeLink: "RediHealth, домашняя страница",
    emergencyQuestion: "Экстренно?",
    call112Short: "Вызов 112",
    menuWord: "Меню",
    closeWord: "Закрыть",
    homeShort: "Главная",
    liveDoctor: "Врач онлайн",
    liveDoctorSub: "Видеоконсультация",
    aiAssistantSub: "Медицинский гид",
    medicineSub: "Название лекарства или рецепт",
    mediatorSub: "Помощь с врачами и бумагами",
    newsSub: "Местные новости и тревоги",
    moreOptions: "Настройки и аккаунт",
    moreTools: "Все разделы",
    moreToolsAndNews: "Другие разделы и новости",
    doctorAndPapers: "Врач и документы",
    doctorAndPapersSub: "Куда идти и что взять",
    askPersonSub: "Напишите, и мы перезвоним",
    footerCareHeading: "Помощь и врачи",
    footerLearnHeading: "Знания и сервисы",
    footerAboutHeading: "О проекте и правила",
  },

  ro: {
    primaryNav: "Navigare principală",
    footerNav: "Navigare în subsolul paginii",
    homeLink: "RediHealth, pagina principală",
    emergencyQuestion: "Urgență?",
    call112Short: "Sună la 112",
    menuWord: "Meniu",
    closeWord: "Închide",
    homeShort: "Acasă",
    liveDoctor: "Medic online",
    liveDoctorSub: "Consultație video live",
    aiAssistantSub: "Ghid medical",
    medicineSub: "Nume medicament sau rețetă",
    mediatorSub: "Ajutor cu medici și acte",
    newsSub: "Alerte și noutăți locale",
    moreOptions: "Setări și cont",
    moreTools: "Mai multe",
    moreToolsAndNews: "Alte instrumente și știri",
    doctorAndPapers: "Doctor și acte",
    doctorAndPapersSub: "Unde mergi și ce acte iei",
    askPersonSub: "Scrie-ne și te sunăm noi",
    footerCareHeading: "Îngrijire și ajutor",
    footerLearnHeading: "Învață și verifică",
    footerAboutHeading: "Despre și legal",
  },
  en: {
    primaryNav: "Main navigation",
    footerNav: "Footer navigation",
    homeLink: "RediHealth, home page",
    emergencyQuestion: "Emergency?",
    call112Short: "Call 112",
    menuWord: "Menu",
    closeWord: "Close",
    homeShort: "Home",
    liveDoctor: "Live doctor",
    liveDoctorSub: "Video consultation",
    aiAssistantSub: "Medical guide",
    medicineSub: "Medicine name or prescription",
    mediatorSub: "Help with doctors and papers",
    newsSub: "Local alerts and updates",
    moreOptions: "Settings and account",
    moreTools: "More tools",
    moreToolsAndNews: "More tools and news",
    doctorAndPapers: "Doctor and documents",
    doctorAndPapersSub: "Where to go and what to bring",
    askPersonSub: "Write to us for a callback",
    footerCareHeading: "Care and help",
    footerLearnHeading: "Learn and tools",
    footerAboutHeading: "About and legal",
  },
  sq: {
    primaryNav: "Navigimi kryesor",
    footerNav: "Navigimi në fund të faqes",
    homeLink: "RediHealth, faqja kryesore",
    emergencyQuestion: "Urgjencë?",
    call112Short: "Thirr 112",
    menuWord: "Menu",
    closeWord: "Mbyll",
    homeShort: "Kreu",
    liveDoctor: "Mjek online",
    liveDoctorSub: "Konsultë me video",
    aiAssistantSub: "Udhëzues mjekësor",
    medicineSub: "Emri i ilaçit ose receta",
    mediatorSub: "Ndihmë me mjekë dhe dokumente",
    newsSub: "Njoftime dhe të reja lokale",
    moreOptions: "Cilësimet dhe llogaria",
    moreTools: "Më shumë",
    moreToolsAndNews: "Më shumë mjete dhe lajme",
    doctorAndPapers: "Mjeku dhe dokumentet",
    doctorAndPapersSub: "Ku të shkosh dhe çfarë duhen",
    askPersonSub: "Na shkruaj dhe të telefonojmë",
    footerCareHeading: "Kujdes dhe ndihmë",
    footerLearnHeading: "Mëso dhe kontrollo",
    footerAboutHeading: "Rreth nesh dhe ligjore",
  },
  it: {
    primaryNav: "Navigazione principale",
    footerNav: "Navigazione a piè di pagina",
    homeLink: "RediHealth, pagina iniziale",
    emergencyQuestion: "Emergenza?",
    call112Short: "Chiama 112",
    menuWord: "Menu",
    closeWord: "Chiudi",
    homeShort: "Home",
    liveDoctor: "Medico online",
    liveDoctorSub: "Videochiamata live",
    aiAssistantSub: "Guida medica",
    medicineSub: "Nome farmaco o ricetta",
    mediatorSub: "Aiuto con medici e documenti",
    newsSub: "Avvisi e novità locali",
    moreOptions: "Impostazioni e account",
    moreTools: "Altri servizi",
    moreToolsAndNews: "Altri strumenti e notizie",
    doctorAndPapers: "Medico e documenti",
    doctorAndPapersSub: "Dove andare e cosa portare",
    askPersonSub: "Scrivici e ti richiamiamo",
    footerCareHeading: "Cure e aiuto",
    footerLearnHeading: "Impara e strumenti",
    footerAboutHeading: "Info e note legali",
  },
  hr: {
    primaryNav: "Glavna navigacija",
    footerNav: "Navigacija u podnožju stranice",
    homeLink: "RediHealth, početna stranica",
    emergencyQuestion: "Hitno?",
    call112Short: "Nazovi 112",
    menuWord: "Izbornik",
    closeWord: "Zatvori",
    homeShort: "Početna",
    liveDoctor: "Liječnik online",
    liveDoctorSub: "Video konzultacija",
    aiAssistantSub: "Medicinski vodič",
    medicineSub: "Naziv lijeka ili recept",
    mediatorSub: "Pomoć s liječnicima i papirima",
    newsSub: "Lokalne vijesti i upozorenja",
    moreOptions: "Postavke i račun",
    moreTools: "Više alata",
    moreToolsAndNews: "Više alata i vijesti",
    doctorAndPapers: "Liječnik i dokumenti",
    doctorAndPapersSub: "Kamo ići i što ponijeti",
    askPersonSub: "Javi nam se i nazvat ćemo",
    footerCareHeading: "Skrb i pomoć",
    footerLearnHeading: "Uči i alati",
    footerAboutHeading: "O nama i pravila",
  },
  rom: {
    primaryNav: "Sherutno drom",
    footerNav: "Telutno drom e rigako",
    homeLink: "RediHealth, angluni rig",
    emergencyQuestion: "Sigardiari?",
    call112Short: "Akhar 112",
    menuWord: "Meniu",
    closeWord: "Phandav",
    homeShort: "Kher",
    liveDoctor: "Doktoro online",
    liveDoctorSub: "Video akharipe",
    aiAssistantSub: "Sastipnasko drom",
    medicineSub: "Anav drabesko vay receta",
    mediatorSub: "Zhutimos doktorenca thaj lila",
    newsSub: "Lokalne avizurya thaj nevimata",
    moreOptions: "Setimata thaj konto",
    moreTools: "Maj but",
    moreToolsAndNews: "Maj but alatura",
    doctorAndPapers: "Doktori thaj lila",
    doctorAndPapersSub: "Kaj te zhas thaj so trubul",
    askPersonSub: "Ramov amenge thaj akharas tut",
    footerCareHeading: "Zhutimos thaj sastipen",
    footerLearnHeading: "Sikljov thaj alatura",
    footerAboutHeading: "Vash amende thaj pravila",
  },
};

export function getChromeCopy(lang: Lang | string | null | undefined): ChromeCopy {
  return chromeCopy[(lang as Lang) ?? "ro"] ?? chromeCopy.ro;
}
