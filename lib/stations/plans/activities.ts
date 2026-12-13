import { tagScore } from '../../lead';

const themes = {
  anime: ['anime', 'manga', 'animation', 'cartoons', 'movies', 'film', 'cinema', 'television'],
  sports: ['football', 'soccer', 'basketball', 'baseball', 'hockey', 'rugby', 'tennis', 'sports'],
  outdoors: ['hiking', 'running', 'walking', 'cycling', 'camping', 'fishing', 'skiing', 'outdoors'],
  games: ['games', 'gaming', 'chess', 'puzzles', 'cards', 'trivia'],
  art: ['art', 'watercolor', 'painting', 'drawing', 'knitting', 'sewing', 'crafts', 'pottery', 'photography'],
  music: ['music', 'jazz', 'records', 'vinyl', 'singing', 'guitar', 'piano'],
  books: ['books', 'reading', 'poetry', 'novels', 'comics'],
  garden: ['gardening', 'plants', 'flowers', 'vegetables'],
};

export const plansTags = Object.values(themes).flat();

type Activity = { theme?: keyof typeof themes; title: string; detail: string };

export const activities = {
  screening: { theme: 'anime', title: 'Couch screening', detail: 'Pick a short episode or scene and compare favorite moments afterward.' },
  storySwap: { theme: 'anime', title: 'Story swap', detail: 'Bring one recommendation each and vote on what to watch or read next.' },
  match: { theme: 'sports', title: 'Living-room match day', detail: 'Pick a game or a highlights reel, then make predictions before pressing play.' },
  skills: { theme: 'sports', title: 'Friendly skills challenge', detail: 'Set up a few easy drills and let everyone pick a challenge to try.' },
  loop: { theme: 'outdoors', title: 'Fresh-air outing', detail: 'Choose a short route or outdoor spot together and keep the pace friendly.' },
  photoHunt: { theme: 'outdoors', title: 'Winter photo hunt', detail: 'Pick three seasonal things to spot, then compare photos back inside.' },
  gameNight: { theme: 'games', title: 'Family game night', detail: 'Choose a quick game, teach the rules, and switch up the teams after a round.' },
  puzzle: { theme: 'games', title: 'Team puzzle break', detail: 'Pick one puzzle or challenge and solve it together before dinner.' },
  studio: { theme: 'art', title: 'Kitchen-table studio', detail: 'Set out what you have on hand and make something inspired by the holidays.' },
  gallery: { theme: 'art', title: 'Mini gallery walk', detail: 'Pick a favorite piece or project to show and share one detail you love.' },
  playlist: { theme: 'music', title: 'Listening party', detail: 'Take turns choosing a track and build a short playlist together.' },
  musicQuiz: { theme: 'music', title: 'Name that tune', detail: 'Take turns playing or humming a short clip for the others to guess.' },
  reading: { theme: 'books', title: 'Reading circle', detail: 'Bring a short excerpt or poem and take turns reading aloud.' },
  bookSwap: { theme: 'books', title: 'Recommendation swap', detail: 'Share a favorite read and leave with one idea for the trip home.' },
  plantSwap: { theme: 'garden', title: 'Plant show-and-tell', detail: 'Show a plant, seed packet, or garden photo and trade growing tips.' },
  winterGarden: { theme: 'garden', title: 'Plan a spring pot', detail: 'Sketch an easy container garden and choose what to try growing.' },
  showAndTell: { title: 'Holiday show-and-tell', detail: 'Bring along a favorite example and tell the others what makes it fun.' },
  tryIt: { title: 'Try it together', detail: 'Pick a beginner-friendly way in and teach the group one thing to try.' },
  quiz: { title: 'After-dinner quiz', detail: 'Write three questions about this interest and give the group a round to guess.' },
} satisfies Record<string, Activity>;

export type ActivityId = keyof typeof activities;
export const activityIds = Object.keys(activities) as ActivityId[];

export function activitiesFor(interest: string): ActivityId[] {
  const matching = activityIds.filter((id) => {
    const { theme }: Activity = activities[id];
    return theme && tagScore(themes[theme], [interest]) > 0;
  });
  return [...matching, 'showAndTell', 'tryIt', 'quiz'];
}
