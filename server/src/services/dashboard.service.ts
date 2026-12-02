import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';

export const getFarmerDashboard = async (farmerId: string) => {
  const farmer = await prisma.farmer.findUnique({
    where: { id: farmerId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      location: true,
      createdAt: true,
    },
  });

  if (!farmer) {
    throw new AppError('Farmer account not found.', 404);
  }

  const [
    totalSoilTests,
    totalAdvisories,
    totalImageAnalyses,
    recentSoilTests,
    recentAdvisories,
    recentImageAnalyses,
  ] = await Promise.all([
    prisma.soilTest.count({ where: { farmerId } }),
    prisma.advisory.count({ where: { farmerId } }),
    prisma.imageAnalysis.count({ where: { farmerId } }),
    prisma.soilTest.findMany({
      where: { farmerId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        ph: true,
        electricalConductivity: true,
        organicCarbon: true,
        nitrogen: true,
        phosphorus: true,
        potassium: true,
        nutrientUnits: true,
        reportFileName: true,
        createdAt: true,
        advisories: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            crop: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    }),
    prisma.advisory.findMany({
      where: { farmerId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        soilTestId: true,
        recommendationType: true,
        createdAt: true,
        crop: {
          select: {
            id: true,
            name: true,
            scientificName: true,
          },
        },
        pestObservation: {
          select: {
            id: true,
            pestName: true,
            severity: true,
          },
        },
      },
    }),
    prisma.imageAnalysis.findMany({
      where: { farmerId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        imageCategory: true,
        identification: true,
        confidenceLevel: true,
        createdAt: true,
      },
    }),
  ]);

  const activityDates = [
    recentSoilTests[0]?.createdAt ?? null,
    recentAdvisories[0]?.createdAt ?? null,
    recentImageAnalyses[0]?.createdAt ?? null,
  ].filter((d): d is Date => d !== null);

  const lastActivityAt =
    activityDates.length > 0
      ? new Date(Math.max(...activityDates.map((d) => d.getTime())))
      : null;

  return {
    farmer,
    stats: {
      totalSoilTests,
      totalAdvisories,
      totalImageAnalyses,
      lastActivityAt,
    },
    recentSoilTests: recentSoilTests.map((st) => ({
      id: st.id,
      ph: st.ph,
      electricalConductivity: st.electricalConductivity,
      organicCarbon: st.organicCarbon,
      nitrogen: st.nitrogen,
      phosphorus: st.phosphorus,
      potassium: st.potassium,
      nutrientUnits: st.nutrientUnits,
      reportFileName: st.reportFileName,
      cropName: st.advisories[0]?.crop?.name ?? null,
      createdAt: st.createdAt,
    })),
    recentAdvisories,
    recentImageAnalyses,
  };
};
