import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { usePropiedades } from "../context/PropiedadesContext";
import "./form.css";

function EditarPropiedad() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPropiedad, updatePropiedad } = usePropiedades();

  const [form, setForm] = useState({
    titulo: "",
    tipo: "",
    estado: "",
    direccion: "",
    precio: "",
    moneda: "",
    superficie: "",
    habitaciones: "",
    banos: "",
    descripcion: ""
  });

  useEffect(() => {
    async function loadData() {
      const data = await getPropiedad(id);
      setForm(data);
    }
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updatePropiedad(id, form);
    navigate("/");
  };

  return (
    <div className="container">
      <form className="form" onSubmit={handleSubmit}>
        <h2>Editar Propiedad</h2>

        <input name="titulo" value={form.titulo} onChange={handleChange} placeholder="Título" />
        <input name="tipo" value={form.tipo} onChange={handleChange} placeholder="Tipo" />
        <input name="estado" value={form.estado} onChange={handleChange} placeholder="Estado" />
        <input name="direccion" value={form.direccion} onChange={handleChange} placeholder="Dirección" />
        <input name="precio" value={form.precio} onChange={handleChange} placeholder="Precio" />
        <input name="moneda" value={form.moneda} onChange={handleChange} placeholder="Moneda" />
        <input name="superficie" value={form.superficie} onChange={handleChange} placeholder="Superficie" />
        <input name="habitaciones" value={form.habitaciones} onChange={handleChange} placeholder="Habitaciones" />
        <input name="banos" value={form.banos} onChange={handleChange} placeholder="Baños" />

        <textarea
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
          placeholder="Descripción"
        />

        <button type="submit">Actualizar</button>
      </form>
    </div>
  );
}

export default EditarPropiedad;