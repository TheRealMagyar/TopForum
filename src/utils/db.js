import { getPool } from "@/utils/mongoose-shim";
import { ensureRuntimeConfig } from "@/utils/runtimeConfig";
import { insertDefaultCategories } from "@/utils/insertDefaultCategories";
import { ensureSystemDocument } from "@/models/systemVariables";

let seedPromise = null;

const connect = async () => {
  ensureRuntimeConfig();
  await getPool();
  if (!seedPromise) {
    seedPromise = (async () => {
      await insertDefaultCategories();
      await ensureSystemDocument();
    })().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  await seedPromise;
};

export default connect;
