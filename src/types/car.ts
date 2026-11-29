export interface CarImageProps {
  uid: string;
  name: string;
  url: string;
}

export interface CarProps {
  id: string;
  name: string;
  model?: string;
  year: string;
  km: string;
  city: string;
  price: string | number;
  uid: string;
  description?: string;
  whatsapp?: string;
  owner?: string;
  images: CarImageProps[];
}
