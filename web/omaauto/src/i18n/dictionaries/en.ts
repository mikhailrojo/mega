export const en = {
  nav: {
    how: 'How it works',
    pricing: 'Pricing',
    support: 'Support',
    getApp: 'Get the app',
  },
  footer: {
    home: 'Home',
    support: 'Support',
    privacy: 'Privacy',
    terms: 'Terms',
    contact: 'Contact',
    languages: 'Languages',
    tagline: 'The trip log that keeps itself.',
  },
  storeButtons: {
    appStore: 'Download on the App Store',
    googlePlay: 'Get it on Google Play',
  },
  phone: {
    monthInReport: 'December, in the report',
    sum: '206 €',
    summary: '412 km · 14 trips',
    limitBarPercent: 37,
    limit: '344 € to the 550 € limit',
    startTrip: 'Start a trip',
    reportsTitle: 'Reports · December',
    notCounted: 'not counted',
    trips: [
      { route: 'Office → Client, Tartu', km: '186 km', counted: true },
      { route: 'Home → Warehouse, Rae', km: '24 km', counted: true },
      { route: 'Warehouse → Bank, Kesklinn', km: '9 km', counted: true },
      { route: 'Home → Supermarket', km: '6 km', counted: false },
    ],
    sendReport: 'Send the report',
    pdfName: 'trip-log-december.pdf',
  },
  home: {
    meta: {
      title: 'Oma Auto - the trip log that keeps itself',
      description:
        'Oma Auto counts the kilometres and route of your work trips by GPS and turns each month into a ready PDF for your accountant. For Estonia (0.50 €/km, up to 550 € a month tax-free) and Finland (0.55 €/km).',
      socialTitle: 'Oma Auto - every work kilometre, paid back',
      socialDescription: 'One button to start a trip. A ready trip log for your accountant in one tap.',
    },
    hero: {
      eyebrow: 'Trip log for your own car',
      titleStart: 'Every work kilometre, ',
      titleAccent: 'paid back',
      titleEnd: '.',
      lead: 'Drive your own car for work? Your employer or your own company can pay you per kilometre tax-free - if there is a trip log. Oma Auto keeps it for you.',
      note: 'No account. Your trips stay on your phone.',
    },
    stats: [
      { value: '0.50 €', label: 'per km tax-free in Estonia, up to 550 € a month' },
      { value: '0.55 €', label: 'per km tax-free in Finland, no monthly limit' },
      { value: '7', label: 'days free to try' },
    ],
    how: {
      eyebrow: 'How it works',
      title: 'Start. Check. Send.',
      steps: [
        {
          title: 'Start a trip',
          text: 'Tap the button when you get in the car. Or let trips start themselves.',
        },
        {
          title: 'Check the month',
          text: 'In Reports, untick the trips that should not count.',
        },
        {
          title: 'Send the report',
          text: 'One tap, and a ready PDF goes to your accountant.',
        },
      ],
    },
    features: {
      eyebrow: 'Features',
      title: 'One button. The rest happens on its own.',
      items: [
        {
          title: 'One button',
          text: 'The main screen shows this month’s sum and one button: Start a trip.',
        },
        {
          title: 'Kilometres and route by themselves',
          text: 'GPS counts the distance and the route while the app is in the background - just don’t force-close it. With location «Always», trips even record themselves.',
        },
        {
          title: 'A reminder in the car',
          text: 'When your phone connects to CarPlay, Oma Auto asks if you want to start a trip.',
        },
        {
          title: 'You decide what counts',
          text: 'In Reports, switch on «Don’t count» and the trip stays out of the report.',
        },
        {
          title: 'The report in one tap',
          text: '«Send the report» makes a ready PDF for your accountant.',
        },
        {
          title: 'Stays on your phone',
          text: 'No account, no cloud. Trips and routes never leave the phone.',
        },
      ],
    },
    law: {
      eyebrow: 'The rule',
      title: 'A trip log turns kilometres into tax-free money.',
      rules: [
        { label: 'Estonia', value: '0.50 €/km', detail: 'Up to 550 € a month. Rules by EMTA.' },
        { label: 'Finland, 2026', value: '0.55 €/km', detail: 'Kilometrikorvaus, no monthly limit.' },
      ],
      text: 'The log needs the date, purpose, route and odometer at the start and end of every trip. Without it the compensation is taxed as salary.',
      note: 'Oma Auto helps you keep the log; it is not tax advice.',
    },
    pricing: {
      eyebrow: 'Pricing',
      title: '7 days free. Then pick a plan.',
      plans: [
        { name: 'Month', price: '3.99 €', detail: 'a month' },
        { name: 'Year', price: '29 €', detail: '2.42 € a month' },
        { name: 'Lifetime', price: '39.99 €', detail: 'once' },
      ],
      note: 'One 10 km work trip covers a month. Cancel any time in your App Store or Google Play subscriptions.',
    },
    cta: {
      title: 'Start your log today.',
      text: '7 days free. In English, Estonian and Russian.',
    },
  },
  support: {
    meta: {
      title: 'Oma Auto support',
      description: 'Answers to common questions about Oma Auto and how to contact us.',
    },
    eyebrow: 'Support',
    title: 'How can we help?',
    lead: 'Write to us - every message reaches the developer directly. You can also write from the app: Settings → Write to us.',
    faq: [
      {
        question: 'Trips are not recorded on their own',
        answer:
          'Automatic recording needs location «Always». The app also has to stay in the background: if you swipe it away completely, kilometres are not counted. You can always tap «Start a trip» on the main screen.',
      },
      {
        question: 'The distance differs from my odometer',
        answer: 'GPS distance is close but not exact. At the end of a trip, correct the odometer to match the dashboard.',
      },
      {
        question: 'How do I leave a trip out of the report?',
        answer: 'Open Reports, tap the trip and switch on «Don’t count». Its kilometres still keep the odometer consistent.',
      },
      {
        question: 'How do I send the log to my accountant?',
        answer: 'In Reports tap «Send the report». You get a ready PDF that you can email or share.',
      },
      {
        question: 'Can it remind me when I get in the car?',
        answer: 'Yes. When the phone connects to CarPlay, Oma Auto sends a notification and asks if you want to start a trip. Notifications need to be allowed.',
      },
      {
        question: 'How much can my company pay?',
        answer:
          'In Estonia up to 0.50 € per km and no more than 550 € a month tax-free (EMTA rules). In Finland the tax-free kilometrikorvaus is 0.55 € per km in 2026, with no monthly limit. Both need a trip log. Ask your accountant how it applies to you.',
      },
      {
        question: 'How much does it cost?',
        answer: '7 days free, then 3.99 € a month, 29 € a year or 39.99 € once. Cancel any time in your App Store or Google Play subscriptions.',
      },
      {
        question: 'Where is my data?',
        answer: 'Only on your phone, there is no account. Deleting the app deletes everything, so send your report every month.',
      },
    ],
    contactTitle: 'Still stuck?',
    contactText: 'Email us and we will get back to you.',
  },
  notFound: {
    title: 'Wrong turn.',
    text: 'This page does not exist.',
    back: 'Back home',
  },
};
