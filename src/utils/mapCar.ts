import { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { CarProps } from "../types/car";

export function mapCar(doc: QueryDocumentSnapshot<DocumentData>): CarProps {
  const data = doc.data();

  return {
    id: doc.id,
    name: data.name,
    year: data.year,
    km: data.km,
    city: data.city,
    price: data.price,
    images: data.images ?? [],
    uid: data.uid,
  };
}
