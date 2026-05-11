import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, query, orderBy } from "firebase/firestore"
import { db } from "../firebase"

export interface FormDownload {
  userId: string
  userName: string
  userEmail: string
  downloadedAt: string
  userDocuments?: Record<string, string> // Documents collected from user
}

export interface Form {
  id: string
  name: string
  description?: string
  fileUrl: string
  fileName: string
  fileSize: number
  fileType: string
  uploadedOn: string
  isActive: boolean
  downloadCondition?: string
  requiredDocuments?: string[] // List of documents to collect before download
  downloads: FormDownload[]
  createdAt: string
  updatedAt: string
}

const COLLECTION_NAME = "forms"

export async function getForms(): Promise<Form[]> {
  try {
    const formsRef = collection(db, COLLECTION_NAME)
    const q = query(formsRef, orderBy("uploadedOn", "desc"))
    const querySnapshot = await getDocs(q)

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Form[]
  } catch (error) {
    console.error("Error fetching forms:", error)
    throw new Error("Failed to fetch forms")
  }
}

export async function getFormById(id: string): Promise<Form | null> {
  try {
    const formRef = doc(db, COLLECTION_NAME, id)
    const formDoc = await getDoc(formRef)

    if (!formDoc.exists()) {
      return null
    }

    return {
      id: formDoc.id,
      ...formDoc.data(),
    } as Form
  } catch (error) {
    console.error("Error fetching form:", error)
    throw new Error("Failed to fetch form")
  }
}

export async function addForm(formData: Omit<Form, "id">): Promise<string> {
  try {
    const formsRef = collection(db, COLLECTION_NAME)
    const docRef = await addDoc(formsRef, {
      ...formData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      downloads: formData.downloads || [],
    })

    return docRef.id
  } catch (error) {
    console.error("Error adding form:", error)
    throw new Error("Failed to add form")
  }
}

export async function updateForm(id: string, formData: Partial<Form>): Promise<void> {
  try {
    const formRef = doc(db, COLLECTION_NAME, id)
    await updateDoc(formRef, {
      ...formData,
      updatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error updating form:", error)
    throw new Error("Failed to update form")
  }
}

export async function deleteForm(id: string): Promise<void> {
  try {
    const formRef = doc(db, COLLECTION_NAME, id)
    await deleteDoc(formRef)
  } catch (error) {
    console.error("Error deleting form:", error)
    throw new Error("Failed to delete form")
  }
}

export async function recordFormDownload(formId: string, downloadData: FormDownload): Promise<void> {
  try {
    const formRef = doc(db, COLLECTION_NAME, formId)
    const formDoc = await getDoc(formRef)

    if (!formDoc.exists()) {
      throw new Error("Form not found")
    }

    const currentDownloads = (formDoc.data().downloads || []) as FormDownload[]
    await updateDoc(formRef, {
      downloads: [...currentDownloads, downloadData],
      updatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error recording form download:", error)
    throw new Error("Failed to record form download")
  }
}

export async function toggleFormStatus(id: string, isActive: boolean): Promise<void> {
  try {
    const formRef = doc(db, COLLECTION_NAME, id)
    await updateDoc(formRef, {
      isActive,
      updatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error toggling form status:", error)
    throw new Error("Failed to toggle form status")
  }
}
