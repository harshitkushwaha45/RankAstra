import { connectDatabase } from '../config/db.js';
import { Article } from '../models/Article.js';
import { MentorshipPlan } from '../models/MentorshipPlan.js';
import { StudyResource } from '../models/StudyResource.js';
import { SEED_ARTICLES, SEED_PLANS, SEED_RESOURCES } from './seedData.js';

export const seedDatabase = async (): Promise<void> => {
  const [articleCount, resourceCount] = await Promise.all([
    Article.countDocuments(),
    StudyResource.countDocuments(),
  ]);

  await Promise.all([
    ...SEED_PLANS.map((plan) =>
      MentorshipPlan.findOneAndUpdate(
        { slug: plan.slug },
        { $set: plan },
        { upsert: true, new: true, runValidators: true }
      )
    ),
    ...(articleCount === 0
      ? SEED_ARTICLES.map((article) =>
          Article.findOneAndUpdate(
            { slug: article.slug },
            { $set: article },
            { upsert: true, new: true, runValidators: true }
          )
        )
      : []),
    ...(resourceCount === 0
      ? SEED_RESOURCES.map((resource) =>
          StudyResource.findOneAndUpdate(
            { slug: resource.slug },
            { $set: resource },
            { upsert: true, new: true, runValidators: true }
          )
        )
      : []),
  ]);

  console.info(
    `[Seed] Upserted ${SEED_PLANS.length} mentorship plans` +
      (articleCount === 0 ? `, ${SEED_ARTICLES.length} sample articles` : '') +
      (resourceCount === 0 ? `, ${SEED_RESOURCES.length} sample resources` : '') +
      '.'
  );
};

// Allow standalone CLI execution: `npm run seed --prefix server`
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('seed.ts') || process.argv[1].endsWith('seed.js'));

if (isDirectRun) {
  (async () => {
    try {
      await connectDatabase();
      await seedDatabase();
      process.exit(0);
    } catch (error) {
      console.error('[Seed] Failed:', error);
      process.exit(1);
    }
  })();
}
