; Custom NSIS script for JARVIS installer
!macro customInstall
  ; Set installation directory to Program Files\JARVIS
  StrCpy $INSTDIR "$PROGRAMFILES64\JARVIS"
!macroend

!macro customUnInstall
  ; Clean up any remaining files
  RMDir /r "$INSTDIR"
!macroend

!macro preInit
  ; Check if running as admin for Program Files install
  UserInfo::GetAccountType
  Pop $0
  StrCmp $0 "Admin" 0 notAdmin
  ; Running as admin, OK
  Goto done
  notAdmin:
  MessageBox MB_ICONWARNING|MB_YESNO "JARVIS se instalará en Program Files y requiere permisos de administrador. ¿Continuar?" IDYES done
  Abort
  done:
!macroend