import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useClientes } from "../context/ClienteContext";
import ClienteCard from "../components/ClienteCard";

function Clientes() {

  const { clientes, cargarClientes, registrarCliente } = useClientes();

  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: ""
  });

  useEffect(() => {
    cargarClientes();
  }, []);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      await registrarCliente(form);

      alert("Cliente registrado");

      setForm({
        nombre: "",
        correo: "",
        telefono: ""
      });

    } catch (error) {

      alert(error.message || "Error registrando cliente");

    }

  };

  return (

    <Layout>

      <h1 className="text-3xl font-bold mb-6">
        Gestión de Clientes
      </h1>


      {/* FORMULARIO */}

      <form
        onSubmit={handleSubmit}
        className="bg-gray-900 p-6 rounded-lg mb-10 max-w-md border border-gray-800"
      >

        <input
          type="text"
          name="nombre"
          placeholder="Nombre"
          value={form.nombre}
          onChange={handleChange}
          className="w-full mb-3 p-3 bg-gray-800 rounded"
          required
        />

        <input
          type="email"
          name="correo"
          placeholder="Correo"
          value={form.correo}
          onChange={handleChange}
          className="w-full mb-3 p-3 bg-gray-800 rounded"
          required
        />

        <input
          type="text"
          name="telefono"
          placeholder="Teléfono"
          value={form.telefono}
          onChange={handleChange}
          className="w-full mb-4 p-3 bg-gray-800 rounded"
          required
        />

        <button
          type="submit"
          className="bg-gray-800 hover:bg-gray-700 px-6 py-2 rounded"
        >
          Registrar Cliente
        </button>

      </form>


      {/* GRID DE CLIENTES */}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

        {clientes.map((cliente) => (

          <ClienteCard
            key={cliente._id}
            cliente={cliente}
          />

        ))}

      </div>

    </Layout>

  );

}

export default Clientes;