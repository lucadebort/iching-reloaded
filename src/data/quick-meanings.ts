/**
 * Quick Meanings — Evocative interpretations for all 64 hexagrams and 384 lines
 *
 * These are NOT translations of the Wilhelm text.
 * They are modern, poetic, accessible readings that capture the essence
 * of each hexagram and line in 2-3 sentences (hexagram) or 1-2 sentences (line).
 *
 * Guidelines:
 * - Evocative but grounded — not academic, not New Age
 * - Present tense, second person implied
 * - Each hexagram meaning is self-sufficient (no prior knowledge needed)
 * - Line meanings focus on the specific energy/situation of that position
 * - lines[0] = Line 1 (bottom), lines[5] = Line 6 (top)
 */

export const quickMeanings: Record<number, { hexagram: string; lines: string[] }> = {
  1: {
    hexagram: "Pure creative force in motion — the first spark before anything takes shape. This is raw initiative, the will to begin, the power that drives everything into being. But strength without direction exhausts itself.",
    lines: [
      "A force still underground, not yet visible. The impulse exists but the moment to act has not arrived.",
      "Influence becomes visible. Others begin to notice what you carry — this is the time to step forward.",
      "Active all day, watchful at night. Intensity without rest. The danger is burning out before you arrive.",
      "A leap — not yet committed. You hover between depths and heights. Either direction is still open.",
      "Full power, fully expressed. This is the moment of greatest reach — everything aligns.",
      "Strength that has overreached. The peak is behind, not ahead. What was power becomes isolation.",
    ],
  },
  2: {
    hexagram: "The ground beneath all things — vast, patient, endlessly supportive. This is the power of receptivity, the strength that comes from yielding rather than forcing. Everything grows from what can hold it.",
    lines: [
      "Frost underfoot. A small sign of what is coming. Pay attention now, before the ground hardens.",
      "Natural, effortless, spacious. No need to force anything — your instinct is already correct.",
      "Hidden brilliance. The wise keep their light contained, not to deceive, but to protect what matters.",
      "Complete reserve. Say nothing, reveal nothing. Silence is not emptiness — it is a shield.",
      "True strength worn quietly. The deepest power does not need to announce itself.",
      "Two forces clash because one forgot its place. This is the cost of overstepping your nature.",
    ],
  },
  3: {
    hexagram: "A seed pushing through frozen ground — everything is chaotic but alive with potential. The birth of something real is never clean. Gather allies, stay patient, and let the form emerge on its own.",
    lines: [
      "Hesitation at the threshold. Do not force the first step — build your support instead.",
      "An offer of help arrives suddenly, almost aggressively. Wait. The confusion will clear itself.",
      "Without a guide, desire drives you blindly into the forest. Knowing when to stop is wisdom, not weakness.",
      "Your strength alone is not enough. Seek out the partnership that makes movement possible.",
      "Too much force breaks the fragile thing being born. Small steps now — grand solutions later.",
      "Total isolation. The connection to others is severed. This is the only line with no way out.",
    ],
  },
  4: {
    hexagram: "A spring emerging from the mountain — fresh but directionless. This is the energy of learning, of not yet knowing. The fool must seek the teacher, not the other way around. Sincerity opens the door; demanding closes it.",
    lines: [
      "Discipline breaks through chaos, but once order is found, the chains must come off.",
      "Bearing with others' mistakes takes more strength than correcting them. Gentleness here is power.",
      "Do not abandon yourself in admiration of another. Imitation is not learning.",
      "Trapped in fantasy, disconnected from the real. This kind of folly brings only embarrassment.",
      "Approaching with innocence and humility. The beginner's mind is the correct mind here.",
      "Punishment without cruelty. Sometimes the only way to teach is to set a firm boundary.",
    ],
  },
  5: {
    hexagram: "Clouds gather but the rain has not yet fallen. The danger ahead is real, but so is your strength if you wait for the right moment. Nourish yourself now. The crossing will come — but not yet.",
    lines: [
      "The danger is far off. Stay in your routine. Patience here is not passive — it is preparation.",
      "Gossip and small conflicts on the riverbank. Do not let petty friction break your composure.",
      "Stuck in the mud, exposed to the approaching threat. Carelessness has placed you here — be alert.",
      "Standing in blood. The situation is dire. There is nothing to do but endure and wait for the turn.",
      "A pause for food and wine amid the waiting. Even in tension, moments of rest are essential.",
      "Three uninvited strangers arrive. Something unexpected enters. Receive it with respect — fortune follows.",
    ],
  },
  6: {
    hexagram: "Two forces pulling in opposite directions — the inner truth says yes, the outer world says no. Conflict is not always wrong, but pursuing it to the bitter end always is. Seek counsel. Meet halfway. Do not cross the great water.",
    lines: [
      "Let the matter drop early. Gossip follows, but the outcome is favorable if you release the fight.",
      "Outmatched. The wise response is retreat — return home, and the conflict finds no fuel.",
      "Stay with what you already have. Old virtues carry you through. Chasing new glory now invites danger.",
      "Turning back from the fight. Accept things as they are. Peace comes from yielding to the natural order.",
      "Bringing the conflict to a fair judge. When the dispute is legitimate, justice is possible.",
      "A hollow victory. The belt of honor is given, then taken away three times by morning. Winning here is losing.",
    ],
  },
  7: {
    hexagram: "Discipline channeled through devotion — an army moves not by force alone but by the trust between leader and follower. This is the power of organized effort, of many acting as one. The cause must be just, and the leader must be worthy.",
    lines: [
      "The army sets out with discipline. Without clear rules from the start, even a righteous cause fails.",
      "In the midst of the army, trusted and capable. This is the heart of leadership — present, not distant.",
      "Too many leaders, or the wrong one. When the dead are carried in the wagon, the campaign has already failed.",
      "Orderly retreat. Knowing when to pull back is not defeat — it is the preservation of what matters.",
      "The threat has entered the field. Hunt it down, but let the eldest lead. Rash youth invites disaster.",
      "Victory complete, rewards distributed. But do not give power to those who lack character — it will unravel everything.",
    ],
  },
  8: {
    hexagram: "Water on the earth — it flows together naturally, seeking its level. This is the power of alliance, of holding together with others around a shared center. But the bond must be genuine. Ask yourself: is your own heart truly open to this union?",
    lines: [
      "Sincerity from the very beginning. The vessel must be full before it can be offered. Truthfulness is the foundation.",
      "The bond comes from within, not from obligation. Genuine connection that dignifies both sides.",
      "Holding together with the wrong people. Look carefully — not everyone who is close belongs close.",
      "Expressing loyalty openly to the leader. When the bond is real, showing it outwardly strengthens it.",
      "The king hunts with beaters on only three sides — one side is open. Those who come, come freely. Those who leave are not chased.",
      "No head to the holding together. The commitment was never fully made. Without a real beginning, there can be no real bond.",
    ],
  },
  9: {
    hexagram: "Wind blowing across the sky — a gentle force that restrains without confronting. You cannot push the great thing through right now. The time calls for small, steady influence. Subtle pressure over time moves what brute force cannot.",
    lines: [
      "Returning to your own path. When the road ahead is blocked, the correct move is to come back and prepare.",
      "Letting yourself be drawn back. This is not weakness — it is recognition that the time is not yet ripe.",
      "The wheels come off the cart. Frustration mounts between partners. Forcing the issue now only makes it worse.",
      "Sincerity dissolves fear. When you hold to truth, even danger passes without harm.",
      "Loyalty that binds neighbors together. Shared sincerity creates a force stronger than any one person.",
      "Rain has already fallen — the tension has resolved. Rest now. Pushing further invites the very thing you avoided.",
    ],
  },
  10: {
    hexagram: "Stepping on the tail of a tiger — and it does not bite. Danger is real, but conduct matters more than circumstance. Walk with awareness, humility, and good humor. The way through peril is not force but grace under pressure.",
    lines: [
      "Simple conduct, plain and honest. Walking forward without pretense. Nothing blocks a path this clear.",
      "The path is smooth and level. A solitary person, undistracted, walks steadily forward. Quiet persistence.",
      "A one-eyed man who thinks he can see. A lame man who thinks he can walk. The tiger bites — because arrogance invited it.",
      "Treading on the tiger's tail with utmost caution. Fear is appropriate here. Careful, careful — and it ends well.",
      "Resolute conduct. You know the danger and walk through it anyway. Determination is necessary, but stay alert.",
      "Look back at how you have walked. If the pattern is complete and true, supreme good fortune. The journey comes full circle.",
    ],
  },
  11: {
    hexagram: "Heaven and earth in harmony — energy flows freely between above and below. This is the great flowering, the season when everything prospers. The small departs, the great approaches. But prosperity, like spring, does not last forever. Use it wisely.",
    lines: [
      "Pulling up a ribbon of grass, the roots come with it. Moving forward draws allies along. The time is right for bold action.",
      "Bearing with the uncultivated, crossing the river boldly, not neglecting the distant. The middle way includes everyone.",
      "No plain without a slope, no going without return. The turn is coming. Remain steadfast and enjoy what remains without grief.",
      "Fluttering down, not boasting of wealth. Meeting your neighbor with openness and sincerity, without reservation.",
      "A sovereign gives his daughter in marriage. Blessing and supreme good fortune. Generosity from the top creates joy below.",
      "The wall falls back into the moat. The army of order dissolves. The prosperous time is ending — accept it without fighting.",
    ],
  },
  12: {
    hexagram: "Heaven and earth do not commune — everything stagnates. The great departs, the small approaches. This is the season of withdrawal, when the worthy retreat and the shallow hold the stage. Endure quietly. Do not spend your energy on what cannot yet receive it.",
    lines: [
      "Pulling up the ribbon of grass, roots come with it. Perseverance brings success and good fortune. Retreat together.",
      "Patient endurance. The small-minded flatter and conform. The great one endures the stagnation without losing center.",
      "They bear shame. Awareness of the disgrace is the first sign that the stagnation is breaking.",
      "Acting on a higher command. Those who share the vision gather around. No blame in moving together.",
      "Standstill is giving way. 'What if it should fail?' Tie it to a mulberry shoot — the roots hold even when the trunk bends.",
      "The standstill comes to an end. First standstill, then joy. The old order dissolves and the new one begins.",
    ],
  },
  13: {
    hexagram: "Fire rising toward heaven — people coming together in the open. True fellowship requires transparency. Hidden agendas poison any union. Start with what is universal, not with what is private, and the gathering holds.",
    lines: [
      "Fellowship at the gate. No one is excluded yet. The beginning of community is open and without faction.",
      "Fellowship within the clan only. Narrowing the circle to insiders creates division. This path leads to humiliation.",
      "Weapons hidden in the thicket, climbing the high hill. Suspicion and defensiveness poison what could have been. No advance for years.",
      "Climbing the wall but unable to attack. Returning to proper relations. Good fortune — the impulse to fight is released.",
      "First they weep and cry out, then they laugh. A great struggle before the meeting. But when genuine fellowship is achieved, nothing can break it.",
      "Fellowship in the meadow — the open field, with no faction, no wall, no secret. Honest but without deep warmth. No regret.",
    ],
  },
  14: {
    hexagram: "Fire high in heaven — radiant, visible, illuminating everything below. Great resources and great responsibility. Abundance is yours, but only if you suppress the ego, honor what is good, and yield to the will of heaven. Possession is not ownership — it is stewardship.",
    lines: [
      "No relationship with what is harmful. Stay away from the wrong, and no blame can reach you.",
      "A great wagon for loading. Whatever the task, you have the capacity for it. Go forward boldly.",
      "A prince offers his possessions to the Son of Heaven. A lesser person cannot do this — only generosity from strength has this power.",
      "Making a distinction between yourself and your neighbor. No envy, no jealousy. Keeping clear boundaries is wisdom here.",
      "Truth that is both accessible and dignified. Others approach you because your sincerity has weight. Trust creates authority.",
      "Blessed by heaven. Good fortune in every direction. The one who possesses much and remains humble receives the final gift.",
    ],
  },
  15: {
    hexagram: "A mountain hidden within the earth — greatness that does not announce itself. Modesty is not self-erasure; it is strength held quietly. What is full empties itself; what is empty fills. The modest person completes everything because nothing opposes them.",
    lines: [
      "A modest person who is also humble about their modesty. This simplicity crosses the great water without drama.",
      "Modesty that expresses itself naturally. The inner quality radiates outward. Perseverance brings good fortune.",
      "A person of merit who remains modest. Others follow because the leader does not demand it. The work is carried through.",
      "Nothing that would not further the expression of modesty. Movement in every direction is beneficial here.",
      "Not boasting of wealth before your neighbor. When necessary, even forceful action is permitted — because it comes from modesty, not ego.",
      "Modesty that has expressed itself. Now it is time to set things in order. March against disorder, but only within your own domain.",
    ],
  },
  16: {
    hexagram: "Thunder rolling out of the earth — a release of pent-up energy that moves everything at once. This is the power of enthusiasm, the moment when music, devotion, and purpose align. Appoint helpers. Set things in motion. The time responds to those who move with joy.",
    lines: [
      "Enthusiasm that expresses itself too loudly. Boasting of connections brings misfortune. Joy is real, but showing off spoils it.",
      "Firm as a rock — not waiting for the full day to see clearly. The one who perceives the first sign acts before the crowd.",
      "Enthusiasm that looks upward for approval. Hesitation. If you do not act when the moment arrives, you will regret it.",
      "The source of enthusiasm. What you gather around yourself is real. Doubt melts away. Friends rally to you like hair to a clasp.",
      "Persistently ill but never dying. The pressure is constant, but it does not destroy you. Something sustains you through it.",
      "Blind enthusiasm — already dark, but still singing. If you change after the delusion breaks, no blame remains.",
    ],
  },
  17: {
    hexagram: "Thunder at rest beneath the lake — the strong yields to the gentle. Following is not submission; it is the wisdom of adapting. When the time changes, the wise person changes with it. Rest when the world rests. The willingness to follow is itself a form of leadership.",
    lines: [
      "The standard is changing. Go out the door and mix with others. Isolation now breeds stagnation.",
      "Clinging to the small boy means losing the man. Choose your alliances wisely — you cannot follow two masters.",
      "Clinging to the strong man means losing the boy. Through following, you find what you seek. Stay on the path.",
      "Following brings gain, but sincerity is essential. Clarity of purpose removes all blame from the harvest.",
      "Sincerity in the good. This is the kind of following that renews the world. Good fortune flows naturally from it.",
      "Bound and tied, then followed to the western mountain. The connection is so strong it becomes a pilgrimage.",
    ],
  },
  18: {
    hexagram: "Wind at the foot of the mountain — stagnation that must be cleared. Something has been neglected or corrupted, and now it must be repaired. This is the work of restoring what others let decay. Three days before the turning point, three days after — plan carefully, then act.",
    lines: [
      "Setting right what the father has left spoiled. The son takes on the inherited burden. Danger, but the outcome is favorable.",
      "Setting right what the mother has left spoiled. Gentle but persistent effort. Do not be too forceful.",
      "Setting right what the father has spoiled, with some regret but no great blame. Slight excess of zeal is better than neglect.",
      "Tolerating what the father has spoiled. Continuing this way leads to humiliation. The problem is visible — act now.",
      "Setting right what the father has spoiled, and receiving praise for it. The restoration succeeds and is recognized.",
      "Not serving king or prince. Setting higher goals for oneself. When the corruption is beyond your sphere, serve your own integrity.",
    ],
  },
  19: {
    hexagram: "Earth over the lake — the great approaches the small with care. This is the energy of approach, of drawing near with authority and warmth. Influence grows when it is generous. But by the eighth month, the tide will turn. Act with full commitment now, knowing the window is real but not permanent.",
    lines: [
      "Joint approach. Firm correctness brings good fortune. The momentum is shared — move forward together.",
      "Joint approach. Good fortune. Everything furthers. The approach is welcomed by both sides.",
      "Comfortable approach — easy, unconcerned. But if concern returns, no blame. Comfort without awareness is the danger.",
      "Complete approach, without reservation. No blame. Openness at the fullest level.",
      "Wise approach. A great prince knows how to draw near. This is the mark of true leadership.",
      "Generous approach, with magnanimity and sincerity. Good fortune without blame. The heart is fully open.",
    ],
  },
  20: {
    hexagram: "Wind blowing over the earth — reaching everywhere, seeing everything. This is the moment for contemplation, not action. Stand at the tower and observe. The way you look at the world shapes what you become. Sincerity in contemplation transforms the observer.",
    lines: [
      "Childlike contemplation. For the immature, no blame. For the mature, humiliation. Seeing without understanding.",
      "Contemplation through the crack of the door. Seeing only fragments. Useful for the sheltered, but not enough for leadership.",
      "Contemplation of one's own life. The turning point between looking outward and looking inward. Choose the direction wisely.",
      "Contemplating the light of the kingdom. It is favorable to act as a guest of the ruler. The wider view becomes available.",
      "Contemplation of one's own life in relation to others. The noble one examines whether his influence brings good or harm.",
      "Contemplation of the highest life. Self-examination so complete that the self disappears. This is not about you anymore.",
    ],
  },
  21: {
    hexagram: "Thunder and lightning — an obstacle between the jaws that must be bitten through. Something blocks the union that should exist. Justice must be applied, clearly and decisively. This is not cruelty; it is the restoration of order. Remove the obstruction.",
    lines: [
      "Feet in stocks. The punishment is mild but stops further wrongdoing. A small correction at the start prevents everything.",
      "Biting through tender meat. The matter is easy. Even going a bit too far is acceptable here.",
      "Biting on dried meat and encountering something poisonous. A small humiliation. The old problem resurfaces, but you endure it.",
      "Biting on dried, bony meat. Finding metal arrows. Difficulty and hardship, but perseverance brings good fortune. The case is hard but just.",
      "Biting on dried, lean meat. Finding yellow gold. The danger is real, but if you remain aware, no blame.",
      "Wearing a wooden cangue that covers the ears. The person cannot hear warnings anymore. The punishment has gone too far or the stubbornness is total.",
    ],
  },
  22: {
    hexagram: "Fire at the foot of the mountain — a quiet glow illuminating form. Grace is the beauty of restraint, of ornament that reveals rather than conceals the truth beneath. Attend to the surface, but do not mistake decoration for substance. Small things succeed here; great decisions require more than beauty.",
    lines: [
      "Grace applied to the toes. Leave the carriage and walk. Choosing simplicity over status. Honest effort over borrowed elegance.",
      "The beard adorns the chin — it moves only because the chin moves. Grace that follows substance, not the other way around.",
      "Graceful and moist. Constant perseverance brings good fortune. Do not let the beauty make you complacent.",
      "Grace or simplicity? A white horse comes flying. This is not a robber — it is a suitor. Choose the honest over the decorated.",
      "Grace in the hills and gardens. The roll of silk is small and meager. Humiliation — then good fortune. Sincerity outweighs appearance.",
      "Simple grace. White, unadorned. When all ornament is stripped away, the essential form remains. No blame.",
    ],
  },
  23: {
    hexagram: "A mountain resting on a thin foundation of earth — the structure is being stripped from below. This is a time of dissolution, not resistance. The strong lines fall one by one. Do not fight the process. Be generous with what remains, and wait for the foundation to rebuild itself.",
    lines: [
      "The leg of the bed is split. Destruction begins at the base. Those who persevere against this are broken. The direction is wrong.",
      "The edge of the bed is split. The destruction reaches higher. There is no support — continuing forward is dangerous.",
      "Splitting apart from those around you. One bond remains true. No blame in this separation — it is necessary.",
      "The bed is split up to the skin. The destruction now touches the person directly. Misfortune is close.",
      "A string of fish — favor gained through the court ladies. Everything furthers. In the midst of collapse, unexpected support appears.",
      "A large fruit uneaten. The strong one survives the stripping away. The cycle turns — what was lost will be restored.",
    ],
  },
  24: {
    hexagram: "Thunder within the earth — the first light returning after the longest darkness. One line of yang at the very bottom. The turning point. Do not rush it. Let the new impulse gather strength in stillness. The solstice is not spring, but it is the promise of spring.",
    lines: [
      "Return from a short distance. Catching the error early. The quickest course correction — no remorse needed.",
      "Quiet return. Voluntary, from within. No one forced the change. This is the most stable kind of turning.",
      "Repeated return. Falling, rising, falling again. Dangerous in its instability, but there is no blame in refusing to quit.",
      "Walking in the midst of others, yet returning alone. The path diverges from the crowd. Individual conviction.",
      "Generous return. Looking honestly at yourself and accepting what you see. No regret follows from this kind of truth.",
      "Missing the return. Blind to the turning point. The armies march in vain — disaster comes from within, not from enemies.",
    ],
  },
  25: {
    hexagram: "Thunder under heaven — movement in harmony with the natural order. Innocence is not naivety; it is acting without calculation, without hidden motive. When your impulse aligns with what is right, the cosmos supports you. If the intent is not pure, every step leads further into confusion.",
    lines: [
      "Innocent behavior brings good fortune. The very first impulse, before thought corrupts it, is correct.",
      "Not counting the harvest while plowing. Not counting the third-year field while clearing. Work for its own sake, not for the reward.",
      "Undeserved misfortune. Someone finds the ox you lost. The villager's gain is the traveler's loss — and neither is at fault.",
      "That which belongs to you cannot be lost. Hold firm. What is truly yours will remain.",
      "An illness not caused by you. Do not try to fix it — it will heal on its own. Interference here creates real damage.",
      "Innocent action, but the time is wrong. The movement is premature. Nothing is gained — wait for the opening.",
    ],
  },
  26: {
    hexagram: "Heaven held within the mountain — immense creative power contained and strengthened by stillness. This is the accumulation of wisdom, character, and force before the great release. Feed on the past. Study the ancient words. The time to act will come, but first, the container must be worthy of the energy.",
    lines: [
      "Danger ahead. It is best to stop. The restraining force says not yet. Heed it.",
      "The axletrees are taken from the wagon. Progress is physically blocked. Do not fight the constraint.",
      "A good horse in pursuit. Practice daily to remain firm and correct. Awareness of danger allows you to advance.",
      "The headboard of a young bull. Prevention before the horns grow. Early training saves immeasurable effort later.",
      "The tusks of a gelded boar. The ferocity is contained at its source. Great good fortune through redirected force.",
      "Commanding the highway of heaven. Success in the widest sense. The accumulated power is finally released.",
    ],
  },
  27: {
    hexagram: "Thunder at the foot of the mountain — the mouth. This hexagram governs nourishment: what you take in, and what you give out. Watch what you feed your body, your mind, your spirit. Watch what words leave your mouth. The quality of your nourishment determines the quality of your life.",
    lines: [
      "Letting go of the sacred tortoise and looking at others with envy. The source of nourishment is already within — stop seeking it outside.",
      "Turning to the hilltop for nourishment — departing from the usual. Seeking sustenance from unusual sources works, but going too far brings misfortune.",
      "Turning away from nourishment entirely. Nothing good comes from this. For ten years, no direction furthers. The rejection of sustenance is the rejection of life.",
      "Turning to the summit for nourishment — with shining eyes like a tiger watching its prey. No blame. Intensity in seeking the right food.",
      "Departing from the usual path. Staying firm brings good fortune. But you cannot cross the great water yet.",
      "The source of nourishment itself. Awareness of the responsibility brings good fortune, even in danger. Being the one who feeds others.",
    ],
  },
  28: {
    hexagram: "The lake rises above the trees — the weight is too great for the structure. The ridgepole bends. This is a time of extraordinary pressure that demands extraordinary measures. Something must give. The noble one stands alone without fear and withdraws from the world without regret.",
    lines: [
      "Spreading white rushes underneath. Using extraordinary care for an extraordinary task. No blame — over-caution here is correct.",
      "A dry poplar sprouts at the root. An older man takes a younger wife. New life from what seemed finished. Everything furthers.",
      "The ridgepole buckles. If you insist on pushing through, it breaks. Misfortune.",
      "The ridgepole is propped up. Good fortune. But if there are ulterior motives, humiliation follows.",
      "A dry poplar blooms at the top. An older woman takes a younger husband. No blame, no praise. The reversal is startling but not wrong.",
      "Crossing the water, it goes over your head. Misfortune — but not blame. The sacrifice was made willingly, with full awareness.",
    ],
  },
  29: {
    hexagram: "Water flowing into a ravine, then flowing on. Danger doubled — the abyss within the abyss. Yet water does not flinch from depth; it fills each hollow completely before moving forward. The teaching here is sincerity in the face of danger. Hold to the truth inside you and move through.",
    lines: [
      "Repetition of the abyss. Falling into a pit within the pit. Losing the way. The danger has become habitual.",
      "The abyss is dangerous. Seek to attain small things only. Do not reach for the grand solution — survive first.",
      "Forward and backward, abyss on abyss. In danger like this, pause. Do not act yet. Let the way reveal itself.",
      "A jug of wine, a bowl of rice, handed in through the window. Simple sincerity in rough times. No blame in this simplicity.",
      "The abyss is not filled to the brim. It is level. When the water finds its level, the danger passes. No blame.",
      "Bound with black ropes, placed among thorns. For three years, nothing is found. The way is completely lost. Misfortune.",
    ],
  },
  30: {
    hexagram: "Fire clinging to its fuel — brightness depends on what it attaches to. This is the light of awareness, of clarity, of civilization itself. But fire without substance burns out. Tend to what feeds the flame. Docility to the nature of what sustains you is the key to lasting radiance.",
    lines: [
      "Footprints crossing in confusion — the light has just awakened. Remain reverent and no blame follows the initial chaos.",
      "Yellow light. The beauty of the middle way. Supreme good fortune in balanced, centered brilliance.",
      "In the light of the setting sun — people either beat the pot and sing, or they groan about old age. Neither response serves. Let the day end with dignity.",
      "Coming like fire, dying like fire, discarded like fire. Sudden, consuming, then gone. Burning too fast leaves nothing behind.",
      "Tears in floods, sighing and lamenting. But from this sorrow, good fortune. The fire of grief purifies what the fire of ambition could not.",
      "The king uses this to march forth and punish. The best course is to kill the leaders and spare the followers. Precision in justice. No blame.",
    ],
  },
  31: {
    hexagram: "The lake on the mountain — the receptive above, the still below. This is the energy of attraction, of mutual influence without force. Something draws two things together naturally. Do not try to understand it; respond to it. Keeping still within while remaining open creates the space where connection happens.",
    lines: [
      "Influence in the big toe. The very first stirring — too subtle to act on, too real to ignore.",
      "Influence in the calves. Do not follow the impulse to move. Wait until the movement comes from a deeper source. Staying still brings good fortune.",
      "Influence in the thighs. Holding onto what follows you. If you run after every feeling, humiliation comes.",
      "Perseverance brings good fortune. Remorse disappears. The wavering of the heart — friends follow your thoughts. Only true purpose creates lasting connection.",
      "Influence in the back of the neck. The deepest part of resolve. No regret. But the influence is felt, not expressed.",
      "Influence in the jaws, cheeks, and tongue. Mere talk. When influence becomes words instead of presence, it loses its power.",
    ],
  },
  32: {
    hexagram: "Thunder and wind reinforcing each other — what endures is not rigid but consistent. Duration is not about refusing to change; it is about remaining true to the essential while adapting to the circumstance. The sun and moon do not deviate from their courses, and the seasons do not rush.",
    lines: [
      "Seeking duration too quickly. Digging the foundations too deep for so new a structure. Nothing is gained by forcing permanence.",
      "Remorse disappears. The person is capable of the task. Staying power that is proportional to the challenge.",
      "Not giving duration to one's character. Someone offers disgrace. Perseverance brings humiliation. The inconsistency is visible to everyone.",
      "No game in the field. If you hunt where there is nothing, you exhaust yourself and catch nothing. Wrong place.",
      "Giving duration to character through gentleness. For a woman, good fortune. For a man, misfortune. Yielding is the path — but know your role.",
      "Restlessness as an enduring condition. Making duration of agitation. Nothing brings good fortune when the root is anxiety.",
    ],
  },
  33: {
    hexagram: "Mountain under heaven — the strong withdraws before the advancing dark. This is not defeat; it is strategic disengagement. The wise person retreats at the right moment, not out of fear but out of clarity. Strength in retreat preserves what strength in battle would lose.",
    lines: [
      "At the tail of the retreat — the most dangerous position. Do not undertake anything now. Just endure.",
      "Held fast with yellow oxhide. The bond is too strong to be broken by anyone. What holds you in place is correct and inevitable.",
      "A halt in retreat. Exhausting and dangerous. Keep retainers and servants close. Survival mode, not strategy.",
      "Voluntary retreat. The great person withdraws gracefully. The small person cannot manage this — they cling.",
      "Friendly retreat. Firmness in decision makes the withdrawal clean. Good fortune follows a clear departure.",
      "Cheerful retreat. Everything furthers. When the separation is complete and the heart is light, the withdrawal was correct.",
    ],
  },
  34: {
    hexagram: "Thunder above heaven — power that has broken through. This is not quiet strength; it is force made visible. But the noble one does not tread paths that are not in accord with established order. Power without principles becomes destruction. The goat that charges the fence injures only itself.",
    lines: [
      "Power in the toes. Advancing now brings misfortune with certainty. The power is in the lowest place — not enough to sustain real movement.",
      "Perseverance brings good fortune. The middle path sustains the power. Neither too aggressive nor too passive.",
      "The inferior person uses power recklessly. The noble one does not. Getting entangled in the hedge. The goat butts and gets caught.",
      "Perseverance brings good fortune. Remorse disappears. The hedge opens, and the entanglement is released. Power concentrated in the great wheel.",
      "Losing the goat with ease. No remorse. Sometimes the source of aggressive energy simply dissolves. Let it go.",
      "The goat butts against the hedge — cannot go forward, cannot go back. Nothing furthers. But recognizing the difficulty brings good fortune eventually.",
    ],
  },
  35: {
    hexagram: "Fire rising above the earth — the sun ascending at midday. Rapid, visible progress. A powerful prince is honored with horses in great numbers. In a single day, three audiences. Recognition comes to those who radiate clarity. But the light must serve, not seek glory.",
    lines: [
      "Progressing but being pushed back. Perseverance brings good fortune. If trust is not yet established, remain calm. No mistake.",
      "Progressing but in sorrow. Perseverance brings good fortune. Receiving this great blessing from the ancestral mother. The gift comes through lineage, not ambition.",
      "All are in accord. Remorse disappears. The group moves together. Common purpose lifts all doubt.",
      "Progress like a hamster — hoarding and scurrying. Perseverance brings danger. The acquisitive approach to advancement invites its own punishment.",
      "Remorse disappears. Take not gain and loss to heart. Undertakings bring good fortune. Everything furthers when you release attachment to outcome.",
      "Progressing with the horns — using force to subdue one's own territory. Awareness of danger. No blame. Perseverance brings humiliation, but the position holds.",
    ],
  },
  36: {
    hexagram: "Fire driven underground — brightness concealed within the earth. This is the darkening of the light, the time when intelligence must hide itself to survive. The outer world is hostile to truth. Remain inwardly firm, outwardly yielding. Let the darkness pass over without extinguishing your flame.",
    lines: [
      "The bird drops its wings in flight. The noble one does not eat for three days, traveling onward. The host has something to say. The descent begins — accept it with dignity.",
      "Wounded in the left thigh. Rescue comes on a strong horse. Good fortune. Help arrives, but you must accept it.",
      "Darkening of the light on the southern hunt. The great chief is captured. Do not expect to correct everything immediately. Patience above all.",
      "Penetrating the left side of the belly. Getting at the heart of the darkness. Then leaving through gate and courtyard. The truth is seen from inside.",
      "Prince Ji's perseverance. Hiding the light so completely that even those closest cannot detect it. This is survival, not surrender.",
      "Not light but darkness. First climbing to heaven, then plunging into earth. The final line of darkness — the cycle must begin again from below.",
    ],
  },
  37: {
    hexagram: "Wind born from fire — warmth that radiates outward from the hearth. The family is the smallest unit of civilization. When the bonds within the household are right — roles clear, words true, conduct steady — the influence extends outward to the world. Begin with what is nearest to you.",
    lines: [
      "Firm seclusion within the family. Regulating the household before others interfere. When foundations are set early, regret is averted.",
      "She should not follow her whims. She should attend within to the food. Perseverance brings good fortune. The center of the home is the center of influence.",
      "When tempers flare, too much severity — but it is better than too much laxness. Remorse from strictness heals; indulgence does not.",
      "She is the treasure of the house. Great good fortune. When someone serves the family with wholehearted devotion, prosperity follows.",
      "As a king, he approaches his family. Fear not. He who has real authority brings love, not intimidation. Good fortune.",
      "His work commands respect. In the end, good fortune. When character is genuine, influence requires no enforcement.",
    ],
  },
  38: {
    hexagram: "Fire above, lake below — two forces moving in opposite directions. Opposition. But opposition also creates the tension from which new understanding emerges. Small things succeed. Do not force unity where difference exists. Find the narrow place where opposites can meet.",
    lines: [
      "Remorse disappears. If you lose your horse, do not run after it — it will return by itself. Meeting evil people, but no blame. Let what needs to separate, separate.",
      "Meeting the master in a narrow lane. No blame. The encounter is unexpected and informal, but it is the right one.",
      "The wagon dragged back, the oxen halted. The man's hair and nose cut off. A terrible start, but not a terrible ending. Hold firm.",
      "Isolated through opposition. But meeting a like-minded person. Mutual trust despite the danger around them. No blame.",
      "Remorse disappears. The companion bites through the wrappings. Going to him — how could it be a mistake? The barrier is imaginary.",
      "Isolated through opposition. Seeing the companion as a pig covered in dirt, as a wagon full of devils. Drawing the bow, then laying it aside. Not a robber — a suitor. Rain falls, and good fortune comes.",
    ],
  },
  39: {
    hexagram: "Water on the mountain — the way forward is blocked by danger. This is not the time to push through the obstruction. Turn inward. Examine yourself. Seek allies and counsel. The obstacle is not permanent, but it is real. Retreating to gather strength is the only intelligent response.",
    lines: [
      "Going leads to obstructions. Coming meets with praise. Turn back — the path forward is shut. What awaits you at home is recognition.",
      "The king's servant encounters obstruction upon obstruction. It is not his own fault. He serves a cause greater than his comfort.",
      "Going leads to obstructions. Hence one comes back. The return brings joy to those who waited. Stay with your own.",
      "Going leads to obstructions. Coming leads to union. The alliance forms in the shared difficulty. Bonds forged in crisis hold.",
      "In the midst of the greatest obstructions, friends come. The helper appears precisely when the need is deepest.",
      "Going leads to obstructions. Coming leads to great good fortune. It furthers to see the great person. The sage returns from withdrawal.",
    ],
  },
  40: {
    hexagram: "Thunder and rain — the tension breaks and the storm clears. Liberation. What was frozen begins to move. What was blocked is released. Do not linger in the aftermath. Return to normal life as quickly as possible. If there is something that still needs doing, do it at dawn.",
    lines: [
      "Without blame. The deliverance has just occurred. Rest. No further comment needed — the release speaks for itself.",
      "One catches three foxes in the field and receives a yellow arrow. Perseverance brings good fortune. Removing the cunning and deceitful elements.",
      "Carrying a burden on your back while riding in a carriage. You invite robbers. Humiliation. Drop the load — it is not yours to carry.",
      "Deliver yourself from your big toe. Then the companion comes, and trust is possible. Rid yourself of the trivial attachment first.",
      "The noble one delivers himself. Good fortune. This proves to the inferior that the liberation is real, not pretended.",
      "The prince shoots at a hawk on a high wall. He hits it. Everything furthers. The final obstacle is removed with precision.",
    ],
  },
  41: {
    hexagram: "The lake at the foot of the mountain — what is below nourishes what is above. Decrease is not loss; it is redistribution. When excess is trimmed from the bottom, the top is strengthened. Simplicity, sincerity, and moderation make even two small bowls sufficient for the offering.",
    lines: [
      "Going quickly after the work is done — no blame. But consider carefully how much to decrease others for the benefit above.",
      "Perseverance furthers. To undertake something brings misfortune. One must increase others without decreasing oneself.",
      "When three people journey together, one is lost. When one person journeys, he finds a companion. Reduce to the essential number.",
      "Decreasing one's faults. Making others hasten to bring joy. No blame. Healing what is sick in yourself.",
      "Someone enriches him. Ten pairs of tortoises cannot oppose it. Supreme good fortune. The gift arrives and cannot be refused.",
      "Increasing others without decreasing oneself. No blame. Perseverance brings good fortune. Obtaining servants. No longer working for private goals.",
    ],
  },
  42: {
    hexagram: "Wind and thunder — increase. The energy from above flows downward to nourish what is below. This is the moment to undertake great things, to cross the great water, to move boldly. When heaven offers increase, receive it with both hands. But use it for others, not only yourself.",
    lines: [
      "It furthers one to accomplish great deeds. Supreme good fortune. No blame. When great energy arrives from above, channel it into great works.",
      "Someone enriches him. Ten pairs of tortoises cannot oppose it. Constant perseverance brings good fortune. The gift of the universe is unmistakable.",
      "Increased by unfortunate events. No blame if sincere. Walking in the middle, reporting to the prince with a seal. Even misfortune can become nourishment.",
      "Walking in the middle and reporting to the prince. It furthers to be used in the removal of the capital. The mediator who serves both sides.",
      "True kindness that asks no questions. Supreme good fortune. Others recognize your sincerity as the kindness it is.",
      "He brings increase to no one. Others strike him. His heart is not constantly steady. Misfortune. Self-serving increase turns to decrease.",
    ],
  },
  43: {
    hexagram: "The lake risen to the sky — the tension is at the breaking point. One dark line remains at the top, and the five light lines press upward. This is the moment of decisive breakthrough. Make the truth known in the royal court. The danger must be proclaimed openly. Resolution requires both courage and caution.",
    lines: [
      "Mighty in the forward-striding toes. Going without being equal to the task brings blame. Strength at the base, but the timing is premature.",
      "A cry of alarm. Arms at evening and at night. Do not fear. Readiness itself is protection.",
      "Being resolute in the cheekbones brings misfortune. The noble one is firmly resolved. Walking alone in the rain — mud splashes. Grumbling, but no blame.",
      "The skin on the thighs is gone — walking is difficult. Led like a sheep, remorse disappears. Hearing these words brings no belief. Stubbornness traps you.",
      "Weeds that must be pulled again and again. Walking in the middle brings no blame. The purslane keeps growing. Persistence in rooting it out.",
      "No cry. In the end, misfortune. The final dark element is ignored. What is not confronted returns.",
    ],
  },
  44: {
    hexagram: "Wind under heaven — spreading everywhere, touching everything. The dark principle re-enters at the bottom, unseen and seemingly harmless. Do not underestimate what appears small. Do not marry what is corrupting. Name it clearly and check it at the first sign.",
    lines: [
      "Check it with a brake of bronze. Even a lean pig has it in him to rage. Stop the negative element immediately and completely.",
      "A fish in the tank. Contained. No blame. Do not show it to the guests. Keep the problem isolated and managed.",
      "The skin on the thighs is gone — walking is hard. Restrained by circumstance from a dangerous meeting. This blockage is protection.",
      "No fish in the tank. The disconnection from the people leads to misfortune. The leader has lost touch with the base.",
      "A melon covered with willow leaves. Hidden excellence. Something drops from heaven. Beauty and substance concealed beneath the ordinary.",
      "Coming to meet with his horns. Humiliation — but no blame. The encounter is aggressive and awkward. The right thing, done gracelessly.",
    ],
  },
  45: {
    hexagram: "The lake above the earth — water gathering in the low places. People gathering around a center. This is the power of assembly, of collecting around a shared purpose. But gathering requires a leader worthy of the offering and a temple worthy of the devotion. Prepare for the unexpected — where crowds gather, disorder is possible.",
    lines: [
      "If you are sincere but not to the end, there will be confusion then gathering. If you cry out, after one grasp of the hand, there is laughter. Do not grieve. Going is without blame.",
      "Letting oneself be drawn brings good fortune and is without blame. If sincere, a small offering is enough. Even the spring sacrifice suffices.",
      "Gathering amid sighs. Nothing furthers. Going is without blame. Slight humiliation. The assembly is not joyful, but it is necessary.",
      "Great good fortune. No blame. The gathering succeeds because the leadership is worthy and the purpose is clear.",
      "Position without merit. No blame. If you are not yet believed, let great and constant perseverance speak for you. Then remorse disappears.",
      "Lamenting and sighing, floods of tears. No blame. The gathering fails or dissolves. Grief is the honest response.",
    ],
  },
  46: {
    hexagram: "A tree growing within the earth — invisible at first, then breaking through. This is the energy of gradual ascent, of pushing upward through effort and devotion. The growth is organic, not forced. See the great person. Fear not. Heading south brings good fortune.",
    lines: [
      "Pushing upward that meets with confidence. Great good fortune. The ascent is welcomed by those above.",
      "Sincerity makes even a small offering acceptable. The spring sacrifice is enough. What matters is the truthfulness, not the scale.",
      "Pushing upward into an empty city. No resistance. The path is open — but the emptiness is also a warning.",
      "The king makes an offering on Mount Qi. Good fortune. No blame. The ascent reaches the sacred. Devotion is recognized.",
      "Perseverance brings good fortune. Pushing upward by steps. Do not rush the ascent. Each step must be earned.",
      "Pushing upward in darkness. It furthers one to be unremittingly persevering. The summit is invisible. Only relentless effort carries you through.",
    ],
  },
  47: {
    hexagram: "The lake has been drained — water below, emptiness above. Exhaustion. Oppression. The situation offers no outward resource. But the great person achieves their destiny even in exhaustion. Words are not believed now — speaking is useless. Only actions, and the quiet persistence of the spirit, carry weight.",
    lines: [
      "Sitting oppressed under a bare tree. Straying into a dark valley. For three years, seeing nothing. The isolation is total, but not eternal.",
      "Oppressed while at meat and drink. The scarlet knee-bands arrive. Making offerings and libations is favorable. Starting forth brings misfortune — but no blame. Abundance masks the underlying constraint.",
      "Oppressed by stone, leaning on thorns and thistles. Entering the house and not seeing the wife. Misfortune. Everything solid has become an obstacle.",
      "Coming very slowly. Oppressed in a golden carriage. Humiliation — but the end is reached. The slow arrival still arrives.",
      "Nose and feet cut off. Oppressed by the man with the purple knee bands. Then joy comes softly. Making offerings and libations is favorable.",
      "Oppressed by creeping vines and movement among precarious situations. If you say to yourself 'moving brings remorse' and then feel remorse, you can set forth. Good fortune.",
    ],
  },
  48: {
    hexagram: "A well at the center of a town — the town may rise or fall, but the water does not change. This is the image of what endures beneath the surface. The source that nourishes regardless of circumstance. Tend the well. Let the rope reach the water. What you draw up sustains everything around you.",
    lines: [
      "Mud in the well. No one drinks from it. Not even animals come to an old well. The source has been neglected too long.",
      "Shooting fish at the bottom of the well. The jug is broken and leaks. The infrastructure is failing. Talent is wasted on trivial pursuits.",
      "The well is cleaned but no one drinks from it. The heart is sorrowful. If the king were clear-minded, fortune could be shared. Good work goes unrecognized.",
      "The well is being lined. No blame. The quiet work of maintenance and repair. Not glamorous, but essential.",
      "The well is clear. A cold spring from which one drinks. The water has reached purity. Others can now drink freely from what you offer.",
      "The well is uncovered. Do not hide it. Supreme good fortune. The source is open, available, and inexhaustible. Trust it completely.",
    ],
  },
  49: {
    hexagram: "Fire in the lake — two forces that annihilate each other. Revolution. The old must be overthrown for the new to emerge. But revolution succeeds only when the time is right, the cause is just, and the leader is trusted. On your own day, you are believed. After the change is complete, regret disappears.",
    lines: [
      "Wrapped in the hide of a yellow cow. Bound and still. The revolution has not yet begun. Do not act. Patience is required at the base.",
      "When one's own day comes, revolution may be attempted. Starting forth brings good fortune. No blame. The timing ripens.",
      "Starting forth brings misfortune. Perseverance means danger. When the talk of revolution has gone around three times and been believed, then you may commit.",
      "Remorse disappears. People believe in the change. Changing the form of government brings good fortune. The revolution is now legitimate.",
      "The great man changes like a tiger. Even before he consults the oracle, he is believed. The transformation is visible, powerful, and trusted.",
      "The noble man changes like a leopard. The small man molts in the face. Starting forth brings misfortune. Remaining firm brings good fortune. The revolution is over — do not keep fighting.",
    ],
  },
  50: {
    hexagram: "Fire over wood — the image of the sacrificial vessel. The cauldron transforms raw material into nourishment for the spirit. Cooking, refining, offering. This hexagram speaks to the sacred work of taking what is base and making it worthy of offering to the highest. Supreme good fortune.",
    lines: [
      "A cauldron with legs upturned. Dumping out the stagnant contents. Taking a concubine for the sake of her son. No blame. The vessel is emptied before it can be filled anew.",
      "There is food in the cauldron. My comrades are envious but cannot harm me. Good fortune. The vessel is full and the jealousy of others cannot diminish what it holds.",
      "The handle of the cauldron is altered. One is impeded in one's way of life. The fat of the pheasant is not eaten. Once rain falls, remorse is spent. Good fortune comes in the end.",
      "The legs of the cauldron are broken. The prince's meal is spilled, and his person is soiled. Misfortune. The vessel fails under the weight of the task.",
      "The cauldron has golden handles and a jade carrying ring. Perseverance furthers. The vessel is sound, noble, and fit for the highest offering.",
      "The cauldron has rings of jade. Great good fortune. Nothing that does not act to further. The vessel is perfected. The offering is received.",
    ],
  },
  51: {
    hexagram: "Thunder upon thunder — shock that shakes everything. The first response is fear and trembling. Then, after the shock passes, laughter and relief. The one who can remain composed during the earthquake — who does not drop the sacrificial spoon — emerges transformed and worthy of the temple.",
    lines: [
      "Shock comes and brings fear and trembling. Then laughter follows. Good fortune. The initial terror resolves into release.",
      "Shock comes bringing danger. You lose your treasures and must climb the nine hills. Do not go in pursuit — they return in seven days.",
      "Shock comes and makes one distraught. If shock spurs action, there is no misfortune. Let the shaking wake you, not freeze you.",
      "Shock is mired in the mud. The force cannot move freely — it sinks into stagnation. The shock exhausts itself without effect.",
      "Shock goes and comes — danger. But the essential tasks are not lost. The shaking continues, but the center holds.",
      "Shock brings ruin and terrified gazing around. Going forth brings misfortune. The shock has not yet reached one's own body but one's neighbor. No blame. Companions grumble.",
    ],
  },
  52: {
    hexagram: "Mountain upon mountain — absolute stillness. When the time demands rest, rest completely. When the back is so still that the body is forgotten, and you walk through the courtyard without seeing the people in it, there is no blame. Stillness is not absence; it is the deepest form of presence.",
    lines: [
      "Keeping the toes still. No blame. Continued perseverance furthers. Stopping the impulse at its very beginning.",
      "Keeping the calves still. The person cannot rescue the one they follow. The heart is not glad. The restraint is involuntary and painful.",
      "Keeping the hips still. Making the sacrum stiff. The heart suffocates. Forcing rigidity into what should be fluid creates inner danger.",
      "Keeping the trunk still. No blame. The stillness reaches the core of the body. A genuine, balanced pause.",
      "Keeping the jaw still. The words have order. Remorse disappears. Speech that comes from stillness is measured and true.",
      "Noble-hearted keeping still. Good fortune. The stillness is complete, through and through. The mountain rests in itself.",
    ],
  },
  53: {
    hexagram: "A tree on the mountain — growing slowly into the wind. Development that cannot be rushed. The wild goose gradually approaches the shore, the tree, the plateau, the summit. Each step is irreversible and correct. This is the hexagram of organic, natural progression — marriages, careers, and inner growth all follow this pattern.",
    lines: [
      "The wild goose gradually draws near the shore. The young son is in danger. Gossip. No blame. The first step is unsteady but necessary.",
      "The wild goose draws near the cliff. Eating and drinking in peace and concord. Good fortune. Solid ground is reached. Celebrate the stability.",
      "The wild goose draws near the plateau. The husband goes and does not return. The wife carries a child but does not bring it forth. Misfortune. The sequence is broken — an advance into the wrong territory.",
      "The wild goose draws near the tree. Perhaps it will find a flat branch. No blame. An awkward place, but the adaptation is possible.",
      "The wild goose draws near the summit. For three years, the woman has no child. In the end, nothing can hinder her. Good fortune. The long wait ends in fulfillment.",
      "The wild goose draws near the clouds. Its feathers can be used for sacred ceremonies. Good fortune. The journey is complete. What was lived becomes offering.",
    ],
  },
  54: {
    hexagram: "Thunder over the lake — the younger sister is given in marriage. Powerful emotion entering a structured arrangement. There is something inherently unequal here, something that cannot be resolved through force. Accept the subordinate position with grace. Undertakings bring misfortune — the situation calls for tact, not ambition.",
    lines: [
      "The marrying maiden as concubine. A lame man who is able to tread. Undertakings bring good fortune. The lesser position, managed with dignity.",
      "A one-eyed man who is able to see. The perseverance of a solitary person furthers. Limited vision, but what remains is clear enough.",
      "The marrying maiden as slave. She comes back as concubine. Expectation is reduced, then partly restored. Patience with the lesser role.",
      "The marrying maiden draws out the allotted time. A late marriage comes in due course. The waiting is voluntary and wise.",
      "The sovereign gives his daughter in marriage. The princess's garments are less fine than those of the waiting maid. The moon nearly at the full. Good fortune. True worth is not in the trappings.",
      "The woman holds the basket, but it is empty. The man stabs the sheep, but no blood flows. Nothing that acts to further. The form is correct, but the substance is missing.",
    ],
  },
  55: {
    hexagram: "Thunder and lightning together — fullness, abundance, the zenith of power. The sun at midday illuminates everything. But midday is also the moment the decline begins. Do not be sad — rejoice in the fullness. Use the great light while it lasts. Illuminate everything you can. Be like the sun at midday.",
    lines: [
      "Meeting the destined ruler. Even together for ten days, no blame. Going is recognized. The partnership amplifies both parties.",
      "The curtain is so thick that the polestar can be seen at noon. Through going, one meets with distrust and hate. If one rouses them with truth, good fortune. Pierce the darkness with light.",
      "The thicket is so thick that the small stars can be seen at noon. The right arm is broken. No blame. The power is obscured and the body weakened, but the truth remains.",
      "The curtain is so thick that the polestar can be seen at noon. Meeting the hidden master. Good fortune. In the deepest darkness, the guiding star becomes visible.",
      "Lines come bringing brilliance. Praise and good fortune. The right companions arrive and the abundance shines again.",
      "The house is in a state of abundance. Screening off the family. Peering through the gate, quiet and deserted. For three years, nothing is seen. Misfortune. Abundance turned to isolation.",
    ],
  },
  56: {
    hexagram: "Fire on the mountain — passing, flickering, never settling. The wanderer finds no permanent home. Move with care. Stay modest. Do not make great claims or seek deep bonds in this season. Small things succeed. The wanderer prospers through quick judgment and a light heart, not through entanglement.",
    lines: [
      "The wanderer busies himself with trivial things. He draws misfortune upon himself by fussing with small matters beneath his dignity.",
      "The wanderer comes to an inn. He has his property with him. He gains the loyalty of a young servant. Modest, correct, and well-provided. A good stage of the journey.",
      "The wanderer's inn burns down. He loses the loyalty of his young servant. Danger. Through carelessness, the temporary shelter is destroyed.",
      "The wanderer rests in a shelter. He obtains his property and an ax. My heart is not glad. The essentials are secured, but something is missing.",
      "He shoots a pheasant, losing one arrow. In the end, this leads to praise and office. The sacrifice leads to recognition on the road.",
      "The bird burns its nest. The wanderer first laughs, then must cry out. Losing the cow through carelessness. Misfortune. The journey ends in loss because the traveler forgot humility.",
    ],
  },
  57: {
    hexagram: "Wind following wind — gentle, penetrating, persistent. Not the force that knocks down the door but the air that seeps through every crack. Gentle influence, repeated, eventually reaches everywhere. This is the nature of a clear command, a consistent intention, a purpose that does not waver. It furthers to see the great person. It furthers to cross the great water.",
    lines: [
      "In advancing and retreating, the perseverance of a warrior furthers. The wind changes direction constantly — but the warrior's intent does not.",
      "Penetration under the bed. Diviners and exorcists are used in great number. Good fortune. No blame. The influence must reach what is hidden and resistant.",
      "Repeated penetration. Humiliation. The same approach tried again and again without variation becomes embarrassing.",
      "Remorse vanishes. During the hunt, three kinds of game are caught. When authority is firm, results come abundantly.",
      "Perseverance brings good fortune. Remorse vanishes. Everything acts to further. No beginning, but an end. Before the change, three days; after, three days. Transformation managed carefully.",
      "Penetration under the bed. One loses one's property and one's ax. Perseverance brings misfortune. The gentle approach has gone too far — it has become subservience.",
    ],
  },
  58: {
    hexagram: "Lake resting upon lake — shared joy, openness, the pleasure of genuine exchange. This is the happiness that comes from truth expressed freely, from friends encouraging friends. But true joy requires inner firmness. Without the hard core, pleasure dissolves into weakness. Joyousness that inspires perseverance succeeds.",
    lines: [
      "Contented joyousness. Good fortune. Joy that expects nothing and demands nothing. The purest form of happiness.",
      "Sincere joyousness. Good fortune. Remorse disappears. The joy is genuine, arising from inner integrity, not from flattery.",
      "Coming joyousness. Misfortune. The pleasure comes from outside and depends on external stimulus. Empty and unsustainable.",
      "Joyousness that is weighed and considered. The choice between higher and lower pleasures. Once the decision is made, peace follows.",
      "Placing trust in something dangerous. Sincerity toward disintegrating influences is dangerous. The wrong object of joy becomes the instrument of harm.",
      "Seductive joyousness. The highest form of joy that is also the most dangerous — because it draws you beyond your limits.",
    ],
  },
  59: {
    hexagram: "Wind blowing over water — dispersing, dissolving, scattering what has hardened. Barriers between people dissolve when something greater calls them together. The king approaches his temple. Cross the great water. This is the time to break through selfishness, rigidity, and isolation by reconnecting with what is sacred and shared.",
    lines: [
      "He brings help with the strength of a horse. Good fortune. Catching the dissolution early, before it hardens. Immediate action.",
      "At the dissolution, he hurries to that which supports him. Remorse disappears. Running toward the foundation, not away from the problem.",
      "He dissolves his self. No remorse. Letting go of ego to serve a larger purpose. The sacrifice is willing.",
      "He dissolves his bond with his group. Supreme good fortune. Dissolution leads to accumulation. A new, broader circle forms. The narrow group dissolves into the universal.",
      "His loud cries are dissolving as sweat. Dissolution — like a king's residence being relocated. No blame. A great announcement that changes the structure.",
      "He dissolves his blood. Departing, keeping at a distance, going out. No blame. The final separation from what is harmful. Self-preservation through withdrawal.",
    ],
  },
  60: {
    hexagram: "Water above the lake — the lake holds only so much before it overflows. Limitation is the art of knowing how much is enough. Too much restriction chokes life; too little lets it flood. The noble one creates forms and measures, examines the nature of virtue and correct conduct. Bitter limitation should not be persevered in.",
    lines: [
      "Not going out of the door and courtyard. No blame. Knowing when not to step out. Conservation of energy at the threshold.",
      "Not going out of the gate and courtyard. Misfortune. The same restraint, but now the timing is wrong. The moment to act has arrived and was missed.",
      "Whoever knows no limitation will have cause to lament. No blame. The consequences of excess teach what discipline could not.",
      "Contented limitation. Success. When the limit feels natural rather than imposed, it creates rather than constrains.",
      "Sweet limitation. Good fortune. Going brings esteem. The one who sets the limits willingly becomes the example others follow.",
      "Bitter limitation. Perseverance brings misfortune. Remorse disappears. The limit has become cruel. It must be relaxed, even though the price was already paid.",
    ],
  },
  61: {
    hexagram: "Wind over the lake — the wind stirs the invisible depths. Inner truth, the force of sincerity that reaches where words cannot. Even pigs and fishes are moved by it. The emptiness at the center of the hexagram is like the hollow heart of a boat — open, receptive, able to cross the great water. Understanding begins with acceptance.",
    lines: [
      "Being prepared brings good fortune. If there are secret designs, it is disquieting. The state of readiness must be open, not calculating.",
      "A crane calling in the shade. Its young answers it. I have a good goblet. I will share it with you. Resonance between kindred spirits. The call meets its answer naturally.",
      "He finds a comrade. Now he beats the drum, now he stops. Now he weeps, now he sings. The dependency on the other makes one unstable. Joy and sorrow both follow the comrade.",
      "The moon nearly at the full. The team horse goes astray. No blame. Near the peak of illumination, something is released. The loss was necessary.",
      "He possesses truth, which links together. No blame. The chain of sincerity that binds all together. The force is not personal — it passes through you.",
      "Cockcrow penetrating to heaven. Perseverance brings misfortune. The voice rises too high. Sincerity pushed beyond its natural limit becomes arrogance.",
    ],
  },
  62: {
    hexagram: "Thunder on the mountain — a small bird in flight. The small exceeds the great. This is a time for small measures, not grand ones. The flying bird carries the message: do not strive upward, strive downward. Humility and smallness are the correct posture. Great things cannot be achieved now; small things can — and must.",
    lines: [
      "The bird meets with misfortune through flying. Nothing can be done about it. The attempt to rise was premature. Blame lies in the timing.",
      "Passing by the ancestor and meeting the ancestress. Not reaching the prince and meeting the official. No blame. The indirect path, the lesser authority — this is correct.",
      "If one is not extremely careful, someone may come from behind and strike one. Misfortune. Caution to the highest degree. The danger is behind you, not ahead.",
      "No blame. Meeting him without passing by. Going brings danger — be on guard. Do not act. Eternal perseverance. The still center in the small time.",
      "Dense clouds, no rain from the western territory. The prince shoots and hits the one in the cave. The effort is made but the breakthrough does not come. Aim carefully.",
      "Passing by without meeting. The flying bird leaves. Misfortune. Overreaching. The small bird flies too high and disaster follows.",
    ],
  },
  63: {
    hexagram: "Water over fire — everything in its proper place. The order is perfect: the pot on the flame, the lines alternating correctly. Completion. But the very moment of perfection is when decay begins. The fox with a wet tail who has nearly crossed. Attention to detail in small things. The beginning was good; the end brings disorder.",
    lines: [
      "He brakes his wheels. He gets his tail in the water. No blame. Stopping at the moment of completion. The impulse to keep going is checked wisely.",
      "The woman loses the curtain of her carriage. Do not run after it — it will come back in seven days. What is lost through completion returns in its own time.",
      "The Illustrious Ancestor disciplined the Devil's Country. After three years, he conquered it. Lesser people should not be employed. The victory requires noble means.",
      "The finest clothes turn to rags. Be careful all day long. In the midst of completion, the first signs of decay appear. Eternal vigilance.",
      "The neighbor in the east who slaughters an ox does not attain as much real happiness as the neighbor in the west with his small offering. The sincere small offering surpasses the lavish empty one.",
      "He gets his head in the water. Danger. The fox crosses but gets wet at the very end. Carelessness in the final moment undoes the journey.",
    ],
  },
  64: {
    hexagram: "Fire over water — nothing is yet in its final place. The transition is not complete. Everything stands at the threshold of a new order. The little fox has nearly crossed the stream, but one slip of the tail and it all begins again. Stay awake until the very last step. Discriminate carefully so that each thing finds its proper place.",
    lines: [
      "He gets his tail in the water. Humiliation. The eagerness to arrive before you have arrived. The mistake of the amateur at the threshold.",
      "He brakes his wheels. Perseverance brings good fortune. The wisdom to hold back when every instinct says go. The ice is not yet thick enough.",
      "Before completion, attack brings misfortune. It furthers to cross the great water. The old order cannot be forced — but the new territory awaits.",
      "Perseverance brings good fortune. Remorse disappears. Shock is needed to discipline the devil's country. For three years, great realms are rewarded. The decisive campaign begins.",
      "Perseverance brings good fortune. No remorse. The light of the noble one is true. Good fortune. The new era dawns. Everything is fresh and correct.",
      "Drinking wine in genuine confidence. No blame. But if you get your head wet, you lose what is true. Celebrate the nearly-complete — but do not lose your clarity in the celebration.",
    ],
  },
};
