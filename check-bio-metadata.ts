import prisma from "./lib/db";

async function main() {
  try {
    const bio = await prisma.bio.findFirst({
      select: { seoTitle: true, seoDescription: true },
    });
    console.log(
      JSON.stringify({
        recordFound: Boolean(bio),
        seoTitleSet: Boolean(bio?.seoTitle.trim()),
        seoDescriptionSet: Boolean(bio?.seoDescription.trim()),
      })
    );
  } finally {
    await prisma.$disconnect();
  } 
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
