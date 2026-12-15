import {TypedUseSelectorHook,useDispatch,useSelector} from "react-redux";
// @ts-nocheck
import  { RootState, AppDispatch } from "./stores";
export const useAppDispatch= ()=> useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;