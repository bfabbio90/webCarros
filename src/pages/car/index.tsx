import { useEffect, useState } from 'react'
import { Container } from '../../components/container'
import { FaWhatsapp } from 'react-icons/fa'
import { useNavigate, useParams } from 'react-router-dom'
import { getDoc, doc } from 'firebase/firestore'
import { db } from '../../services/firebaseConnection'
import { Swiper, SwiperSlide } from 'swiper/react'
import { CarProps } from '../../types/car'

export function CarDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState<CarProps>();
  const [sliderPreview, setSliderPreview] = useState<number>(2);

  useEffect(() => {
    async function loadCar() {
      if (!id) {
        return;
      }

      const snapshot = await getDoc(doc(db, "cars", id));

      if (!snapshot.exists()) {
        navigate("/", { replace: true });
        return;
      }

      const data = snapshot.data();

      setCar({
        id: snapshot.id,
        name: data.name,
        year: data.year,
        city: data.city,
        model: data.model,
        uid: data.uid,
        description: data.description,
        whatsapp: data.whatsapp,
        price: data.price,
        km: data.km,
        owner: data.owner,
        images: data.images ?? [],
      });
    }

    loadCar();
  }, [id, navigate]);

  useEffect(() => {
    function handleResize() {
      setSliderPreview(window.innerWidth < 720 ? 1 : 2);
    }

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    }
  }, [])

  const whatsappMessage = encodeURIComponent(`Olá, vi esse ${car?.name ?? "carro"} e fiquei interessado.`);

  return (
    <Container>
      <Swiper
        slidesPerView={sliderPreview}
        pagination={{ clickable: true }}
        navigation
      >
        {car?.images.map(image => (
          <SwiperSlide key={image.name}>
            <img src={image.url} alt={car.name} className='w-full h-96 object-cover' />
          </SwiperSlide>
        ))}
      </Swiper>

      {car && (
        <main className='w-full bg-white rounded-lg p-6 my-4'>
          <div className='flex flex-col sm:flex-row mb-4 items-center justify-between'>
            <h1 className='font-bold text-3xl text-black'>{car.name}</h1>
            <h1 className='font-bold text-3xl text-black'>{car.price}</h1>
          </div>
          <p>{car.model}</p>

          <div className='flex w-full gap-6 my-4'>
            <div>
              <p>Cidade</p>
              <strong>{car.city}</strong>
            </div>
            <div>
              <p>Ano</p>
              <strong>{car.year}</strong>
            </div>
          </div>

          <div className='flex w-full gap-6 my-4'>
            <div>
              <p>KM</p>
              <strong>{car.km}</strong>
            </div>
          </div>

          <strong>Descrição</strong>
          <p className='mb-4'>{car.description}</p>

          <strong>Telefone / Whatsapp</strong>
          <p>{car.whatsapp}</p>

          <a
            href={`https://api.whatsapp.com/send?phone=${car.whatsapp}&text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className='bg-green-500 w-full text-white flex items-center justify-center gap-2 my-6 h-11 text-xl rounded-lg font-medium cursor-pointer'>
            Conversar com o vendedor
            <FaWhatsapp size={26} color="#FFF" />
          </a>
        </main>
      )}
    </Container>
  )
}
