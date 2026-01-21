import dotenv from "dotenv";
import { getJsonDataFromFile, validateJson, writeJsonDataToFile } from "./utils-Json.js";
import configDataSchema from './schemas/configData.schema.js';

const envFile = `.env.${process.env.NODE_ENV || "development"}`;
dotenv.config({ path: envFile });

// Costanti di configurazione
const filePath = process.env.FILE_PATH;

(async () => {
  // Carica e valida i dati degli utenti
  const configData = await getJsonDataFromFile('/resources/configData.json');
  validateJson(configData, configDataSchema, "configData.json");

  const genericMyAgendaUserCode = configData.configs.genericMyAgendaUserCode;
  const customMyAgendaUserCode = configData.configs.customMyAgendaUserCode;
  const customMyAgendaUserEmail = configData.configs.customMyAgendaUserEmail;

  const tenants = configData.tenants;

  try {
    const dummyTentants = await getJsonDataFromFile(filePath);

    let changes = false;
    if (dummyTentants) {
      for (const dummyTentant of dummyTentants) {
        if (tenants.includes(dummyTentant.ipa)) {

          const dummyTenantUsers = dummyTentant.users;
          if (dummyTenantUsers) {
            const customMyAgendaUser = getUserByUserIdentifier(dummyTenantUsers, customMyAgendaUserCode);
            const genericMyAgendaUser = getUserByUserIdentifier(dummyTenantUsers, genericMyAgendaUserCode);
            if (!customMyAgendaUser && genericMyAgendaUser) {
              console.debug("Updating tenant :", genericMyAgendaUser.ipa);
              const newDummyUser = {
                identifier: customMyAgendaUserCode,
                provider: genericMyAgendaUser.provider,
                ipa: genericMyAgendaUser.ipa,
                email: customMyAgendaUserEmail,
                firstName: customMyAgendaUserCode,
                lastName: genericMyAgendaUser.lastName,
                gender: genericMyAgendaUser.gender,
                spidCode: genericMyAgendaUser.spidCode,
                trustLevel: genericMyAgendaUser.trustLevel,
                roles: genericMyAgendaUser.roles,
                organizations: genericMyAgendaUser.organizations,
                applications: genericMyAgendaUser.applications,
                fiscalCode: customMyAgendaUserCode
              };
              dummyTentant.users.push(newDummyUser);
              changes = true;
            }
          }
        }

      }
      if (changes) {
        console.debug("Saving changes");
        await writeJsonDataToFile(filePath, dummyTentants);
        console.debug("Changes saved correctly");
      } else {
        console.debug("No changes to save");
      }
    }
    console.log("File aggiornato correttamente");

  } catch (err) {
    console.error("Errore:", err.message);
  }
})();

// --- Helper Functions ---
function getUserByUserIdentifier(dummyTentantsUsers, userIdentifier) {
  for (const dummyUser of dummyTentantsUsers) {
    if (dummyUser.identifier === userIdentifier) {
      return dummyUser;
    }
  }
  return null;
}
