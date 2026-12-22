import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Paginate from 'react-paginate';
import toast, { Toaster } from 'react-hot-toast';
import type { Movie } from '../../types/movie';
import { fetchMovies } from '../../services/movieService';
import SearchBar from '../SearchBar/SearchBar';
import MovieGrid from '../MovieGrid/MovieGrid';
import MovieModal from '../MovieModal/MovieModal';
import Loader from '../Loader/Loader';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import css from './App.module.css';

// react-paginate 8 exposes a nested default in Vite's production bundle.
const ReactPaginate =
  'default' in Paginate ? (Paginate.default as typeof Paginate) : Paginate;

export default function App() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['movies', query, page],
    queryFn: ({ signal }) => fetchMovies(query, page, signal),
    enabled: Boolean(query),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const movies = data?.results ?? [];
  const totalPages = data?.total_pages ?? 0;

  useEffect(() => {
    if (data?.results.length === 0) {
      toast.error('No movies found for your request.');
    }
  }, [data]);

  function handleSearch(nextQuery: string) {
    if (nextQuery === query && page === 1) {
      if (isError) void refetch();
      if (data?.results.length === 0)
        toast.error('No movies found for your request.');
      return;
    }
    toast.dismiss();
    setQuery(nextQuery);
    setPage(1);
  }

  return (
    <div className={css.app} inert={!!selectedMovie}>
      <SearchBar onSubmit={handleSearch} />
      <Toaster />
      {isLoading && <Loader />}
      {isError && <ErrorMessage />}
      {movies.length > 0 && totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={({ selected }) => setPage(selected + 1)}
          forcePage={page - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}
      {movies.length > 0 && (
        <MovieGrid movies={movies} onSelect={setSelectedMovie} />
      )}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </div>
  );
}
