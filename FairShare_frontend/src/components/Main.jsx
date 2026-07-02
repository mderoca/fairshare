export default function Main() {

    function handleSubmit(formData) {
        const question = formData.get('question')
    }
    return (
        <div className="flex flex-col items-center pt-20 px-4">

            <form
                action={handleSubmit}
                className="flex flex-row gap-4 justify-center"
            >
                <input
                    aria-label="Ask question"
                    placeholder="Why the term 'ethical billionaire' is an oxymoron?"
                    name="question"
                    className="bg-white shadow-sm rounded-md p-2 w-123.5 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/10"
                />
                <button
                    className="flex flex-row bg-black text-white justify-center items-center gap-2 w-50 rounded-md
                           hover:bg-gray-800 active:scale-95 transition-all duration-150"
                >
                    <span>Ask a question ?</span>
                </button>
            </form>
        </div>
    )
}