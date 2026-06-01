import { db } from "../lib/firebase/firebase"
import { collection, getDocs, writeBatch, doc } from "firebase/firestore"

async function migrateMembers() {
  console.log("Starting migration...")
  const membersRef = collection(db, "members")
  const snapshot = await getDocs(membersRef)
  
  console.log(`Found ${snapshot.docs.length} members to migrate.`)
  
  let count = 0
  let batch = writeBatch(db)
  
  for (const memberDoc of snapshot.docs) {
    const data = memberDoc.data()
    if (data.name && !data.name_lowercase) {
      batch.update(doc(db, "members", memberDoc.id), {
        name_lowercase: data.name.toLowerCase()
      })
      count++
    }
    
    // Firestore batches are limited to 500 operations
    if (count % 500 === 0 && count > 0) {
      await batch.commit()
      batch = writeBatch(db)
      console.log(`Migrated ${count} members...`)
    }
  }
  
  if (count % 500 !== 0) {
    await batch.commit()
  }
  
  console.log(`Migration complete! Total members updated: ${count}`)
}

migrateMembers().catch(console.error)
