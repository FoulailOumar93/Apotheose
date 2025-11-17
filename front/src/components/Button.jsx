const Button = ( {borderColor, bgColor, textColor, text} ) => {
  return (
    <button className={`rounded mx-2 my-2 ${borderColor} ${bgColor} ${textColor} px-4 py-2`}>
      <a href="">{text}</a>
    </button>
  );
};
// example usage: <Button color="blue" text="Click me" />
export default Button;