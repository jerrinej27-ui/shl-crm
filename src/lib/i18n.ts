import { LanguageCode } from '../types/nexus';

interface TranslationDict {
  welcomeBack: string;
  journeyTitle: string;
  discoverCta: string;
  submitEnquiry: string;
  bookAppointment: string;
  activeEnquiries: string;
  registrations: string;
  achievements: string;
  support: string;
  messages: string;
  documents: string;
  feedback: string;
  profile: string;
  aiMatchCta: string;
  journeySteps: string[];
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: {
    welcomeBack: 'Welcome back to Social House Learning',
    journeyTitle: 'Your SHL Leadership Journey',
    discoverCta: 'Explore Opportunities',
    submitEnquiry: 'Submit New Enquiry',
    bookAppointment: 'Book Counselor Session',
    activeEnquiries: 'My Enquiries',
    registrations: 'Registrations & Tickets',
    achievements: 'Achievements & Mentors',
    support: 'Support & Resolutions',
    messages: 'Messages & AI Advisor',
    documents: 'Secure Document Wallet',
    feedback: 'Feedback & Loyalty',
    profile: 'Profile & Privacy',
    aiMatchCta: 'Get AI Program Matches',
    journeySteps: [
      'Discover SHL',
      'Explore Opportunities',
      'Submit Enquiry',
      'Connect',
      'Register',
      'Participate',
      'Receive Support',
      'Track Achievements',
      'Stay Connected',
    ],
  },
  hi: {
    welcomeBack: 'सोशल हाउस लर्निंग में आपका स्वागत है',
    journeyTitle: 'आपकी SHL नेतृत्व यात्रा',
    discoverCta: 'अवसर खोजें',
    submitEnquiry: 'नई पूछताछ भेजें',
    bookAppointment: 'काउंसलर सत्र बुक करें',
    activeEnquiries: 'मेरी पूछताछ',
    registrations: 'पंजीकरण और डिजिटल टिकट',
    achievements: 'उपलब्धियां और मेंटर्स',
    support: 'सहायता और समाधान',
    messages: 'संदेश और AI सलाहकार',
    documents: 'सुरक्षित दस्तावेज़ वॉलेट',
    feedback: 'प्रतिक्रिया और लॉयल्टी',
    profile: 'प्रोफ़ाइल और गोपनीयता',
    aiMatchCta: 'AI कार्यक्रम सुझाव प्राप्त करें',
    journeySteps: [
      'SHL खोजें',
      'अवसर देखें',
      'पूछताछ भेजें',
      'संपर्क करें',
      'पंजीकरण',
      'भागीदारी',
      'सहायता प्राप्त करें',
      'उपलब्धियां ट्रैक करें',
      'जुड़े रहें',
    ],
  },
  es: {
    welcomeBack: 'Bienvenido de nuevo a Social House Learning',
    journeyTitle: 'Tu Camino de Liderazgo en SHL',
    discoverCta: 'Explorar Oportunidades',
    submitEnquiry: 'Enviar Consulta',
    bookAppointment: 'Reservar Sesión',
    activeEnquiries: 'Mis Consultas',
    registrations: 'Inscripciones y Boletos',
    achievements: 'Logros y Mentores',
    support: 'Soporte y Resoluciones',
    messages: 'Mensajes y Asesor IA',
    documents: 'Billetera de Documentos',
    feedback: 'Opiniones y Lealtad',
    profile: 'Perfil y Privacidad',
    aiMatchCta: 'Recomendaciones IA',
    journeySteps: [
      'Descubrir SHL',
      'Explorar Programas',
      'Enviar Consulta',
      'Conectar',
      'Inscribirse',
      'Participar',
      'Recibir Soporte',
      'Seguir Logros',
      'Seguir Conectado',
    ],
  },
  fr: {
    welcomeBack: 'Bienvenue sur Social House Learning',
    journeyTitle: 'Votre Parcours Leadership SHL',
    discoverCta: 'Découvrir les Opportunités',
    submitEnquiry: 'Soumettre une Demande',
    bookAppointment: 'Réserver un Entretien',
    activeEnquiries: 'Mes Demandes',
    registrations: 'Inscriptions et Billets',
    achievements: 'Réussites et Mentors',
    support: 'Assistance et Résolutions',
    messages: 'Messages et Conseiller IA',
    documents: 'Coffre-fort de Documents',
    feedback: 'Avis et Fidélité',
    profile: 'Profil et Confidentialité',
    aiMatchCta: 'Recommandations IA',
    journeySteps: [
      'Découvrir SHL',
      'Explorer',
      'Demander',
      'Connecter',
      'S’inscrire',
      'Participer',
      'Support',
      'Certifications',
      'Rester Connecté',
    ],
  },
};

export function getT(lang: LanguageCode | undefined): TranslationDict {
  return TRANSLATIONS[lang || 'en'] || TRANSLATIONS.en;
}
