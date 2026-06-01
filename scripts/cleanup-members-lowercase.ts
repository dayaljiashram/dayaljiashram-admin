import { db } from "../lib/firebase/firebase"
import { collection, getDocs, writeBatch, doc, deleteField } from "firebase/firestore"

async function cleanupMembers() {
  console.log("Starting cleanup...")
  const membersRef = collection(db, "members")
  const snapshot = await getDocs(membersRef)
  
  console.log(`Found ${snapshot.docs.length} members to check for cleanup.`)
  
  let count = 0
  let batch = writeBatch(db)
  
  for (const memberDoc of snapshot.docs) {
    const data = memberDoc.data()
    if (data.name_lowercase) {
      batch.update(doc(db, "members", memberDoc.id), {
        name_lowercase: deleteField()
      })
      count++
    }
    
    if (count % 500 === 0 && count > 0) {
      await batch.commit()
      batch = writeBatch(db)
      console.log(`Cleaned up ${count} members...`)
    }
  }
  
  if (count % 500 !== 0) {
    await batch.commit()
  }
  
  console.log(`Cleanup complete! Total members updated: ${count}`)
}

cleanupMembers().catch(console.error)
