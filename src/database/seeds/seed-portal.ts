import { dataSource } from '../data-source.js';
import { seedAcademic } from './academic.seed.js';
import { seedContent } from './content.seed.js';
import { seedEmployment } from './employment.seed.js';
import { seedInstitutional } from './institutional.seed.js';
import { seedLeads } from './leads.seed.js';
import { seedRoles } from './roles.seed.js';

async function runPortalSeed() {
  await dataSource.initialize();
  try {
    const summary = await dataSource.transaction(async (manager) => {
      const rolesInserted = await seedRoles(manager);
      const institutional = await seedInstitutional(manager);
      const academic = await seedAcademic(manager);
      const jobOffersInserted = await seedEmployment(
        manager,
        institutional.institutionByName,
        academic.programBySlug,
      );
      const content = await seedContent(manager);
      const leadsInserted = await seedLeads(manager, academic.programBySlug);

      return {
        roles: rolesInserted,
        institutions: institutional.institutionsInserted,
        resolutions: institutional.resolutionsInserted,
        areas: academic.areasInserted,
        programs: academic.programsInserted,
        modules: academic.modulesInserted,
        jobOffers: jobOffersInserted,
        news: content.newsInserted,
        mediaFiles: content.mediaInserted,
        reviews: content.reviewsInserted,
        leads: leadsInserted,
      };
    });

    console.log('Portal seed completed successfully:');
    console.table(summary);
  } finally {
    await dataSource.destroy();
  }
}

await runPortalSeed();
