import { Container } from "../../components/container";
import { useEffect, useState, useContext } from "react";
import { DashboardHeader } from "../../components/dashboardHeader";
import { FiTrash2 } from 'react-icons/fi'
import { collection, getDocs, where, query, doc, deleteDoc } from "firebase/firestore";
import { db, storage } from "../../services/firebaseConnection"
import { ref, deleteObject } from 'firebase/storage'
import { AuthContext } from "../../contexts/AuthContext"
import toast from "react-hot-toast";
import { CarProps } from "../../types/car";
import { mapCar } from "../../utils/mapCar";

export function Dashboard() {
  const [cars, setCars] = useState<CarProps[]>([]);
  const { user } = useContext(AuthContext)

  useEffect(() => {
    async function loadCars() {
      if (!user?.uid) {
        return;
      }

      const queryRef = query(collection(db, "cars"), where("uid", "==", user.uid))
      const snapshot = await getDocs(queryRef)
      setCars(snapshot.docs.map(mapCar));
    }

    loadCars();
  }, [user])

  async function handleDeleteCar(car: CarProps) {
    try {
      await deleteDoc(doc(db, "cars", car.id));

      await Promise.all(
        car.images.map((image) =>
          deleteObject(ref(storage, `images/${image.uid}/${image.name}`))
        )
      );

      setCars((prevCars) => prevCars.filter((item) => item.id !== car.id));
      toast.success("Anúncio excluído com sucesso.");
    } catch {
      toast.error("Erro ao excluir o anúncio.");
    }
  }

  return (
    <Container>
      <DashboardHeader />

      <main className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cars.map(car => (
          <section key={car.id} className="w-full bg-white rounded-lg relative">
            <button
              onClick={() => handleDeleteCar(car)}
              className="absolute bg-white w-14 h-14 rounded-full flex items-center justify-center right-2 top-2 drop-shadow-2xl cursor-pointer hover:bg-red-500 text-amber-50 transition duration-300"
              aria-label={`Excluir ${car.name}`}
            >
              <FiTrash2 size={26} color="#000" />
            </button>

            {car.images[0]?.url && (
              <img
                className="w-full rounded-lg mb-2 max-h-70"
                src={car.images[0].url}
                alt={car.name}
              />
            )}

            <p className="font-bold mt-1 px-2 mb-2">{car.name}</p>

            <div className="flex flex-col px-2">
              <span className="text-zinc-700">
                Ano {car.year} | {car.km} Km
              </span>
              <strong className="text-black font-bold mt-4">
                R$ {car.price}
              </strong>
            </div>

            <div className="w-full h-px bg-slate-200 my-2"></div>
            <div className="px-2 pb-2">
              <span className="text-black">
                {car.city}
              </span>
            </div>
          </section>
        ))}
      </main>
    </Container>
  )
}
