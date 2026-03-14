/**
 * Voices of the Sages — Curated content
 * Quotes, context, and reflections from the great interpreters of the I Ching.
 */

import type { ImageSourcePropType } from 'react-native';

// Dithered portrait images (black on transparent, apply tintColor in component)
export const SAGE_PORTRAITS: Record<string, ImageSourcePropType> = {
  confucius: require('../../../../assets/portrait-confucius.png'),
  laotzu: require('../../../../assets/portrait-laotzu.png'),
  zhuxi: require('../../../../assets/portrait-zhuxi.png'),
  wilhelm: require('../../../../assets/portrait-wilhelm.png'),
  jung: require('../../../../assets/portrait-jung.png'),
};

export interface SageReading {
  id: string;
  quote: string;
  source: string;
  context: string;
  reflection?: string;
}

/** Definition with i18n keys — text resolved at render time */
export interface SageReadingDef {
  id: string;
  hasReflection: boolean;
}

export interface Sage {
  id: string;
  name: string;
  dates: string;
  character: string; // Chinese character(s) for ethereal portrait
  tagline: string;
  accent: string; // color key from theme
  readings: SageReading[];
}

export interface SageDef {
  id: string;
  character: string;
  accent: string;
  readingDefs: SageReadingDef[];
}

export const SAGES: Sage[] = [
  {
    id: 'confucius',
    name: 'Confucius',
    dates: '551\u2013479 BCE',
    character: '\u5B54',
    tagline: 'The teacher who wore through the binding',
    accent: 'goldPrimary',
    readings: [
      {
        id: 'confucius-1',
        quote: 'If years were added to my life, I would give fifty to the study of the Changes, and might then escape falling into great errors.',
        source: 'Analects, VII.16',
        context: 'Confucius reportedly made this statement late in life, expressing regret that he had not studied the I Ching earlier. The passage reveals how even the greatest Chinese philosopher felt humbled before the depth of the Changes. In traditional accounts, he studied his copy so intensely that the leather binding of the bamboo scrolls wore through three times \u2014 a phrase that became a Chinese proverb for devoted scholarship.',
        reflection: 'What would you devote fifty years of study to, if you could?',
      },
      {
        id: 'confucius-2',
        quote: 'The Changes is a book vast and great, in which everything is completely contained. It has the Way of heaven in it, the Way of the earth, and the Way of humanity.',
        source: 'The Great Treatise (Xi Ci Zhuan), Part I',
        context: 'The Great Treatise is the most important of the Ten Wings \u2014 the set of commentaries traditionally attributed to Confucius and his school. Here the Changes is described not as a fortune-telling device but as a mirror of the cosmos itself: the patterns of heaven, the structures of earth, and the principles that guide human conduct. All three layers are present in every hexagram.',
      },
      {
        id: 'confucius-3',
        quote: 'The superior man, when resting in safety, does not forget that danger may come. When in a state of security, he does not forget the possibility of ruin.',
        source: 'The Great Treatise (Xi Ci Zhuan), Part II',
        context: 'This principle lies at the heart of the I Ching\u2019s worldview: change is the only constant. The wise person lives in awareness of cycles \u2014 knowing that what rises must fall, what is full must empty. This is not pessimism but vigilance. The Changes teaches us to read the signs of transition before they arrive.',
        reflection: 'In what area of your life are you resting in security without watching for change?',
      },
      {
        id: 'confucius-4',
        quote: 'Writing cannot express words completely. Words cannot express thoughts completely. Are we then unable to see the thoughts of the holy sages? The sages set up the images in order to express their thoughts completely.',
        source: 'The Great Treatise (Xi Ci Zhuan), Part I',
        context: 'A profound observation on the limits of language. Confucius argues that the hexagram symbols succeed precisely where words fail. The six lines of each hexagram communicate something that no amount of prose can capture \u2014 a direct, imagistic knowledge. This is why the I Ching uses imagery (mountain, lake, thunder, wind) rather than abstract argument. The image speaks to the intuition, not just the intellect.',
      },
      {
        id: 'confucius-5',
        quote: 'The Changes has no consciousness, no action; it is quiet and does not move. But when stimulated, it penetrates all the situations under heaven.',
        source: 'The Great Treatise (Xi Ci Zhuan), Part I',
        context: 'The book lies inert until consulted. It does not seek you out; it waits. But in the moment of casting \u2014 when the coins fall and the lines take shape \u2014 it responds with uncanny precision. Confucius captures the paradox that has fascinated practitioners for millennia: the Oracle appears passive, yet its answers penetrate to the core of the situation.',
        reflection: 'Have you experienced a moment when the Oracle\u2019s response felt impossibly precise?',
      },
    ],
  },
  {
    id: 'laotzu',
    name: 'Lao Tzu',
    dates: '~6th century BCE',
    character: '\u8001',
    tagline: 'The sage of the wordless teaching',
    accent: 'goldMuted',
    readings: [
      {
        id: 'laotzu-1',
        quote: 'The Tao that can be told is not the eternal Tao. The name that can be named is not the eternal name.',
        source: 'Tao Te Ching, Chapter 1',
        context: 'The opening lines of the Tao Te Ching mirror the deepest teaching of the I Ching: ultimate reality cannot be captured in language. The hexagrams are not answers \u2014 they are pointers. The moment you fix a reading into a rigid interpretation, you lose the living truth it was trying to convey. Both texts teach us to hold meaning lightly, to stay open to what cannot be said.',
        reflection: 'When have you found truth in something you could not quite put into words?',
      },
      {
        id: 'laotzu-2',
        quote: 'The softest thing in the universe overcomes the hardest thing in the universe. That which has no substance enters where there is no space.',
        source: 'Tao Te Ching, Chapter 43',
        context: 'Water, the softest element, carves through rock. Breath, which has no mass, fills every corner of the lungs. This principle echoes through the I Ching: Hexagram 29 (The Abysmal, Water) teaches that water\u2019s power lies not in force but in persistence and adaptability. The yielding line (yin) is not weaker than the firm (yang) \u2014 it is more enduring.',
      },
      {
        id: 'laotzu-3',
        quote: 'Knowing others is intelligence; knowing yourself is true wisdom. Mastering others is strength; mastering yourself is true power.',
        source: 'Tao Te Ching, Chapter 33',
        context: 'The I Ching is fundamentally a tool for self-knowledge. You come to the Oracle with a question about the world, and it reflects back the truth about yourself. Every reading is a mirror. Lao Tzu reminds us that the real journey of the Changes is not outward prediction but inward discovery \u2014 the most difficult and most rewarding kind of knowledge.',
        reflection: 'What has the I Ching shown you about yourself that you did not expect?',
      },
      {
        id: 'laotzu-4',
        quote: 'In the pursuit of learning, every day something is acquired. In the pursuit of Tao, every day something is dropped.',
        source: 'Tao Te Ching, Chapter 48',
        context: 'The path of the Changes is both: you study the hexagrams (learning) and you practice letting go of fixed ideas (Tao). The I Ching teaches through accumulation \u2014 sixty-four situations, three hundred eighty-four lines \u2014 but its wisdom comes through subtraction: the moment you stop trying to control the answer and simply listen to what the Oracle says.',
      },
      {
        id: 'laotzu-5',
        quote: 'The master observes the world but trusts his inner vision. He allows things to come and go. His heart is open as the sky.',
        source: 'Tao Te Ching, Chapter 12',
        context: 'This is the ideal state for consulting the I Ching: alert but not grasping, receptive but not passive. The best readings come when you ask your question with sincerity and then receive the answer without trying to make it fit your wishes. An open heart receives the Oracle\u2019s truth; a closed one hears only its own echo.',
      },
    ],
  },
  {
    id: 'zhuxi',
    name: 'Zhu Xi',
    dates: '1130\u20131200 CE',
    character: '\u6731',
    tagline: 'The scholar who renewed the ancient wisdom',
    accent: 'etherealIndigo',
    readings: [
      {
        id: 'zhuxi-1',
        quote: 'Before heaven and earth existed, there was already the principle of the Changes. But the Changes without the world would have nothing to express, and the world without the Changes would have no order.',
        source: 'Commentary on the I Ching (Zhouyi Benyi)',
        context: 'Zhu Xi, the greatest Neo-Confucian philosopher, argued that the principles encoded in the I Ching are not human inventions but expressions of the fundamental structure of reality. The hexagrams did not create these patterns \u2014 they revealed them. Just as mathematics describes laws that existed before any mathematician, the Changes maps an order that preceded the book itself.',
      },
      {
        id: 'zhuxi-2',
        quote: 'The I Ching is the basis of all learning. If you understand the Changes, all the other classics become clear.',
        source: 'Conversations of Master Zhu (Zhuzi Yulei)',
        context: 'For six hundred years, Zhu Xi\u2019s commentary was the standard interpretation used in China\u2019s imperial examinations. He placed the I Ching first among the Five Classics, arguing that its principles of yin and yang, change and constancy, permeate every other text in the Chinese tradition. Understanding the Changes, in his view, was the master key to all knowledge.',
        reflection: 'What foundational principle, once understood, has illuminated other areas of your life?',
      },
      {
        id: 'zhuxi-3',
        quote: 'Do not approach the Oracle frivolously. The virtue of the question determines the clarity of the answer.',
        source: 'Conversations of Master Zhu (Zhuzi Yulei)',
        context: 'Zhu Xi was firm on this point: the I Ching responds to the quality of attention you bring to it. A casual question receives a confused answer. A sincere question, asked from genuine need, receives penetrating clarity. This is not superstition \u2014 it is a practical observation about how contemplative tools work. The depth of your question creates the conditions for the depth of the answer.',
      },
      {
        id: 'zhuxi-4',
        quote: 'The principle of the Changes is simply the principle of yin and yang. All the complexity of the sixty-four hexagrams comes from just two forces interacting.',
        source: 'Commentary on the I Ching (Zhouyi Benyi)',
        context: 'From the broken line and the unbroken line, everything else follows. Two forces, six positions, sixty-four combinations \u2014 and within those combinations, a map of every human situation. Zhu Xi marvelled at the economy of the system: infinite complexity generated from the simplest possible duality. The Changes is a reminder that nature builds cathedrals from a handful of elements.',
      },
    ],
  },
  {
    id: 'wilhelm',
    name: 'Richard Wilhelm',
    dates: '1873\u20131930',
    character: '\u885B',
    tagline: 'The bridge between East and West',
    accent: 'goldDark',
    readings: [
      {
        id: 'wilhelm-1',
        quote: 'To most people, the I Ching seems a collection of absurd magical spells. They do not realize that this book represents a thorough philosophy of life, based on the profoundest insight.',
        source: 'Introduction to the I Ching',
        context: 'Wilhelm spent twenty-five years in China, arriving as a young missionary and departing as a devoted student of Chinese wisdom. He worked for years with the Confucian scholar Lao Nai-Hsuan to produce his German translation. This opening salvo in his introduction is a gentle rebuke to Western dismissiveness \u2014 and an invitation to approach the text with the seriousness it deserves.',
      },
      {
        id: 'wilhelm-2',
        quote: 'The Chinese mind, as I see it at work in the I Ching, seems to be exclusively preoccupied with the chance aspect of events. What we call coincidence seems to be the chief concern of this peculiar mind.',
        source: 'Introduction to the I Ching',
        context: 'Wilhelm identified the key difference between Western and Chinese thought: where the West asks "why?" (seeking causes), the Chinese ask "what is happening together at this moment?" (seeking patterns). The I Ching operates on this second principle \u2014 reading the quality of a moment, not its causes. This insight prepared the ground for Jung\u2019s concept of synchronicity.',
        reflection: 'Do you tend to ask "why is this happening?" or "what is this moment telling me?"',
      },
      {
        id: 'wilhelm-3',
        quote: 'In the I Ching, a completely new method of exploring the secrets of nature was developed. The Book of Changes was intended to be a guide to the practice of life.',
        source: 'Introduction to the I Ching',
        context: 'Wilhelm emphasized that the I Ching is not a book of theory but a book of practice. It was designed to be used, not merely studied. Every hexagram offers not abstract principles but concrete guidance for specific moments in human life. This practical orientation is what has kept the I Ching alive for five thousand years while countless philosophical systems have been forgotten.',
      },
      {
        id: 'wilhelm-4',
        quote: 'The hexagrams and lines in their changes and transformations serve for imparting instruction. The appended judgments serve for the issuing of warnings.',
        source: 'The Great Treatise, Wilhelm translation',
        context: 'In his translator\u2019s notes, Wilhelm stressed that the I Ching\u2019s tone is never fatalistic. The Judgments and line texts do not predict an inevitable future \u2014 they warn and instruct. They say: "If you continue on this path, here is where it leads." The Changes gives you the power to change. Its warnings are gifts, not sentences.',
        reflection: 'Think of a time when a warning \u2014 heeded in time \u2014 altered the course of events.',
      },
      {
        id: 'wilhelm-5',
        quote: 'What is important is that the ancient Chinese sages contemplated the images of nature and obtained insight into the principles of the universe. These sages found the key to understanding all existence.',
        source: 'Introduction to the I Ching',
        context: 'For Wilhelm, the genius of the I Ching was that it was born from observation, not speculation. Fu Xi looked at nature. King Wen looked at human situations. Confucius looked at both. The hexagrams are not inventions imposed on reality; they are patterns extracted from it. To study the Changes is to learn to see the patterns that were always there.',
      },
    ],
  },
  {
    id: 'jung',
    name: 'Carl Jung',
    dates: '1875\u20131961',
    character: '\u69AE',
    tagline: 'The explorer of the collective unconscious',
    accent: 'etherealViolet',
    readings: [
      {
        id: 'jung-1',
        quote: 'The I Ching does not offer itself with proofs and results; it does not vaunt itself, nor is it easy to approach. Like a part of nature, it waits until it is discovered.',
        source: 'Foreword to the I Ching (1949)',
        context: 'Jung\u2019s foreword to the English edition of Wilhelm\u2019s translation was a watershed moment: one of the West\u2019s most respected psychologists took the I Ching seriously as a tool for understanding the psyche. His opening characterization captures the Oracle\u2019s peculiar dignity \u2014 it makes no claims, demands no faith. It simply exists, like a mountain or a river, waiting for those who are ready to find it.',
        reflection: 'What has found you at the right moment, without you seeking it?',
      },
      {
        id: 'jung-2',
        quote: 'Synchronicity takes the coincidence of events in space and time as meaning something more than mere chance, namely, a peculiar interdependence of objective events among themselves as well as with the subjective states of the observer.',
        source: 'Synchronicity: An Acausal Connecting Principle (1952)',
        context: 'Jung coined the term "synchronicity" to describe what the I Ching had been demonstrating for millennia: that events which coincide in time can share a meaningful connection that has nothing to do with cause and effect. When you cast the coins and the hexagram resonates with your situation, this is not because the coins caused the insight. It is because the moment \u2014 your question, the falling coins, the answer \u2014 is a unified whole.',
      },
      {
        id: 'jung-3',
        quote: 'Whoever invented the I Ching was convinced that the hexagram worked out in a certain moment coincided with the latter in quality no less than in time.',
        source: 'Foreword to the I Ching (1949)',
        context: 'This is Jung\u2019s clearest explanation of why the I Ching works. Each moment has a quality \u2014 a character, a texture, a pattern. The hexagram you cast captures that quality just as a photograph captures light. The ancient Chinese did not see this as magic; they saw it as reading the signature of the moment. Jung, trained in Western empiricism, found this idea not absurd but deeply compelling.',
        reflection: 'Do moments in your experience seem to have distinct qualities or textures?',
      },
      {
        id: 'jung-4',
        quote: 'For more than thirty years I have interested myself in this oracle technique, and it has not appeared to me as a mere mechanical procedure, but as something of a live encounter.',
        source: 'Foreword to the I Ching (1949)',
        context: 'Jung did not study the I Ching from a detached academic distance. He used it personally for decades, consulting it on significant decisions and during periods of uncertainty. His testimony is that of a practitioner, not just a theorist. The Oracle, he found, has a personality \u2014 sometimes stern, sometimes gentle, often surprising, always honest.',
      },
      {
        id: 'jung-5',
        quote: 'The less one thinks about the theory of the I Ching, the more soundly one sleeps.',
        source: 'Foreword to the I Ching (1949)',
        context: 'Jung\u2019s wry humour surfaces here. The I Ching presents a fundamental challenge to the Western worldview: it works, but we cannot explain why. Jung advises: stop trying. Use the Oracle, listen to its answers, observe the results. If you wait for a rational explanation before engaging with it, you will wait forever. The proof of the Changes is in the practice, not the theory.',
        reflection: 'Are there things you trust in practice even though you cannot fully explain them?',
      },
    ],
  },
];

/** i18n-ready sage definitions — text resolved at render time via t() */
export const SAGE_DEFS: SageDef[] = [
  {
    id: 'confucius',
    character: '\u5B54',
    accent: 'goldPrimary',
    readingDefs: [
      { id: 'confucius-1', hasReflection: true },
      { id: 'confucius-2', hasReflection: false },
      { id: 'confucius-3', hasReflection: true },
      { id: 'confucius-4', hasReflection: false },
      { id: 'confucius-5', hasReflection: true },
    ],
  },
  {
    id: 'laotzu',
    character: '\u8001',
    accent: 'goldMuted',
    readingDefs: [
      { id: 'laotzu-1', hasReflection: true },
      { id: 'laotzu-2', hasReflection: false },
      { id: 'laotzu-3', hasReflection: true },
      { id: 'laotzu-4', hasReflection: false },
      { id: 'laotzu-5', hasReflection: false },
    ],
  },
  {
    id: 'zhuxi',
    character: '\u6731',
    accent: 'etherealIndigo',
    readingDefs: [
      { id: 'zhuxi-1', hasReflection: false },
      { id: 'zhuxi-2', hasReflection: true },
      { id: 'zhuxi-3', hasReflection: false },
      { id: 'zhuxi-4', hasReflection: false },
    ],
  },
  {
    id: 'wilhelm',
    character: '\u885B',
    accent: 'goldDark',
    readingDefs: [
      { id: 'wilhelm-1', hasReflection: false },
      { id: 'wilhelm-2', hasReflection: true },
      { id: 'wilhelm-3', hasReflection: false },
      { id: 'wilhelm-4', hasReflection: true },
      { id: 'wilhelm-5', hasReflection: false },
    ],
  },
  {
    id: 'jung',
    character: '\u69AE',
    accent: 'etherealViolet',
    readingDefs: [
      { id: 'jung-1', hasReflection: true },
      { id: 'jung-2', hasReflection: false },
      { id: 'jung-3', hasReflection: true },
      { id: 'jung-4', hasReflection: false },
      { id: 'jung-5', hasReflection: true },
    ],
  },
];
