import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 1. Seed Insurance Rules
  const rules = [
    {
      ruleCode: "MIG-001",
      requirementDescription: "Migraine with aura (G43.109) requires documentation of visual disturbances or sensory symptoms preceding the organic headache.",
      category: "Neurology"
    },
    {
      ruleCode: "MIG-002",
      requirementDescription: "Chronic migraine (G43.709) requires evidence of headache occurring on 15 or more days per month for more than 3 months.",
      category: "Neurology"
    },
    {
      ruleCode: "NAV-001",
      requirementDescription: "Nausea and vomiting (R11.2) must be documented separately if not a standard symptom of the primary diagnosis.",
      category: "Symptomatic"
    }
  ];

  for (const rule of rules) {
    await prisma.insuranceRules.upsert({
      where: { ruleCode: rule.ruleCode },
      update: {},
      create: rule,
    });
  }

  // 2. Seed Medical Encounters
  const encounters = [
    {
      patientName: "Alice Johnson",
      doctorNotes: "Patient presented with severe throbbing headache on the left side, accompanied by sensitivity to light and sound. Nausea reported. Symptoms lasted 6 hours. Prescribed sumatriptan 50mg.",
      status: "Pending Review",
      aiConfidence: 85.5
    },
    {
      patientName: "Bob Smith",
      doctorNotes: "Bob reports recurring headaches for the past 4 months, appearing roughly 18 days a month. Patient describes them as intense pressure. No aura reported. History of hypertension.",
      status: "Pending Review",
      aiConfidence: 92.0
    }
  ];

  for (const encounter of encounters) {
    await prisma.medicalEncounter.create({
      data: encounter,
    });
  }

  console.log('Seed data created successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
