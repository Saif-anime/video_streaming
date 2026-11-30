import React from "react";

const Input = ({ data, value, onChange }) => {
  return (
    <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <label
        className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2"
        htmlFor={data.name}
      >
        {data.title}
      </label>
      <input
        required={data.required}
        className="appearance-none block w-full bg-gray-200 text-gray-700 border rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white"
        id={data.name}
        name={data.name}
        type={data.type}
        accept={data.accept}
        placeholder={data.placeholder}
        {...(data.type !== "file" ? { value } : {})}
        onChange={onChange}
      />
    </div>
  );
};

export default Input;
