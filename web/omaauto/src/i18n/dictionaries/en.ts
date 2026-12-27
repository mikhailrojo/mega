export const en = {
  nav: {
    how: 'How it works',
    features: 'Features',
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
    month: 'December',
    taxFree: 'tax-free',
    workKm: '412 km of work trips',
    left: '344 € left to the 550 € limit',
    toClassify: 'To classify',
    swipeHint: 'right work, left personal',
    trips: [
      { route: 'Office → Client, Tartu', meta: '186 km · as work: +93 €', kind: 'pending' },
      { route: 'Home → Warehouse, Rae', meta: '24 km · work', kind: 'work' },
      { route: 'Warehouse → Bank, Kesklinn', meta: '9 km · work', kind: 'work' },
      { route: 'Home → Supermarket', meta: '6 km · personal', kind: 'personal' },
    ],
    pdf: 'PDF ready',
  },
  home: {
    meta: {
      title: 'Oma Auto - mileage log for Estonia that keeps itself',
      description:
        'Oma Auto records your car trips, lets you swipe work or personal and gives you a ready sõidupäevik every month, so your company can pay you up to 0.50 €/km tax-free.',
      socialTitle: 'Oma Auto - get your 550 € a month back',
      socialDescription: 'Car trips recorded on their own. A ready Estonian mileage log every month.',
    },
    hero: {
      badge: 'Sõidupäevik for Estonia',
      titleStart: 'Get your ',
      titleAccent: '550 €',
      titleEnd: ' a month back.',
      lead: 'Drive your own car for your company? It can pay you up to 0.50 € per km tax-free - if you keep a trip log. Oma Auto keeps it for you.',
      notePlain: 'No account. Trips stay on your phone. ',
      noteAccent: 'No ads.',
    },
    stats: [
      { value: '0.50 €', label: 'per km tax-free' },
      { value: '550 €', label: 'a month, max' },
      { value: '0', label: 'accounts needed' },
      { value: '3', label: 'languages' },
    ],
    ticker: ['Trips on their own', 'Swipe work or personal', 'Odometer always right', 'Monthly PDF', 'Honest edit history', 'Business Register search'],
    how: {
      eyebrow: 'How it works',
      title: 'Drive. Swipe. Send.',
      steps: [
        {
          number: '01',
          title: 'Just drive',
          text: 'With location "Always", Oma Auto notices a trip by itself, measures it and finds where you started and stopped. Or start a work trip with one tap.',
        },
        {
          number: '02',
          title: 'Swipe it',
          text: 'Right for work, left for personal. Or answer right in the notification after the trip. Pick a purpose: client, warehouse, bank or your own.',
        },
        {
          number: '03',
          title: 'Send the log',
          text: 'At the end of the month the PDF is ready: driver, car, dates, purpose, odometer at the start and end of every trip, total km and the amount to pay.',
        },
      ],
    },
    features: {
      eyebrow: 'Why Oma Auto',
      title: 'Everything the tax office asks for. Nothing more.',
      items: [
        {
          number: '01',
          title: 'Odometer always right',
          text: 'Every trip, work or personal, moves the odometer on. Correct it against the dashboard any time - new trips continue from there.',
        },
        {
          number: '02',
          title: 'Honest edit history',
          text: 'Change any trip later. Every change is kept, so the log holds up in a tax audit.',
        },
        {
          number: '03',
          title: 'Personal trips stay private',
          text: 'They never appear in the report. They only keep the odometer of the next work trip consistent.',
        },
        {
          number: '04',
          title: 'Your company in a second',
          text: 'Type the name and pick your company from the Estonian Business Register.',
        },
        {
          number: '05',
          title: 'Live on the lock screen',
          text: 'During a manual trip the distance is right on your lock screen. Put the phone away.',
        },
        {
          number: '06',
          title: 'Stays on your phone',
          text: 'No account, no cloud. Routes and trips never leave the phone.',
        },
      ],
    },
    law: {
      eyebrow: 'The rule',
      title: 'Up to 550 € a month, tax-free.',
      text: 'In Estonia a company can pay up to 0.50 € per km and no more than 550 € a month for work trips in a personal car without taxes. The condition is a trip log with the date, purpose and odometer at the start and end of each trip. Without it the whole amount is taxed as salary.',
      note: 'Oma Auto helps you keep the log; it is not tax advice.',
    },
    cta: {
      title: 'Start your log today.',
      text: 'Free. Estonian, English and Russian.',
    },
  },
  support: {
    meta: {
      title: 'Oma Auto support',
      description: 'Answers to common questions about Oma Auto and how to contact us.',
    },
    eyebrow: 'Support',
    title: 'How can we help?',
    lead: 'Write to us - every message reaches the developer directly.',
    faq: [
      {
        question: 'Trips are not recorded on their own',
        answer:
          'Automatic trips need location "Always" (iPhone) or "Allow all the time" (Android). Check it in the phone settings for Oma Auto. You can always start a trip by hand from the main screen.',
      },
      {
        question: 'The distance differs from my odometer',
        answer: 'GPS distance is close but not exact. At the end of a trip correct the odometer reading to match the dashboard.',
      },
      {
        question: 'Can I change a trip later?',
        answer: 'Yes. Open the trip and change it. Every change is kept in the edit history, in case of a tax audit.',
      },
      {
        question: 'What is the 0.50 €/km limit?',
        answer:
          'In Estonia a company can pay up to 0.50 € per km and up to 550 € a month tax-free for work trips in a personal car, if a trip log is kept. Ask your accountant how it applies to you.',
      },
      {
        question: 'Where is my data?',
        answer: 'Only on your phone. Deleting the app deletes everything, so export your monthly logs.',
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
