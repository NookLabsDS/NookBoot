; Programma di installazione: solo per l'utente corrente, così non serve la password di amministratore.
Unicode true
Target amd64-unicode
SetCompressor zlib ; file un po' più grande, ma si crea e si installa in fretta
!include MUI2.nsh
!include LogicLib.nsh
!define APP "NookBooth"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\NookBooth"

Name "${APP}"
OutFile "${OUT}"
RequestExecutionLevel user
Var Back
InstallDir "$LOCALAPPDATA\Programs\${APP}"
BrandingText "NookLabs"
VIProductVersion "${VERSION}.0"
VIAddVersionKey ProductName "${APP}"
VIAddVersionKey CompanyName "NookLabs"
VIAddVersionKey LegalCopyright "NookLabs"
VIAddVersionKey FileDescription "Installazione di ${APP}"
VIAddVersionKey FileVersion "${VERSION}"

!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TEXT "Installa ${APP} su questo PC.$\r$\n$\r$\nSe ${APP} è aperto, viene chiuso. Impostazioni e scatti nella cartella Documenti restano come sono.$\r$\n$\r$\nTocca Avanti per continuare."
!define MUI_COMPONENTSPAGE_NODESC
!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP}.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Apri ${APP}"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Italian"

; Prima chiede al programma di chiudersi, poi lo chiude
!macro CloseApp
  nsExec::Exec 'taskkill /IM ${APP}.exe'
  Pop $0
  ${If} $0 == 0
    Sleep 2500
    nsExec::Exec 'taskkill /F /IM ${APP}.exe'
    Pop $0
    Sleep 800
  ${EndIf}
!macroend

Function .onInit
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\${APP}" ; cartella fissa: la disinstallazione la svuota
  ReadEnvStr $Back NOOKBOOTH_BACK ; c'è quando l'installazione parte da dentro NookBooth
FunctionEnd
Function .onInstSuccess
  ${If} ${Silent}
  ${AndIf} $Back != ""
    Exec '"$INSTDIR\${APP}.exe"'
  ${EndIf}
FunctionEnd
Function .onInstFailed
  ${If} ${Silent}
  ${AndIf} $Back != ""
  ${AndIf} ${FileExists} $Back
    Exec '"$Back"'
  ${EndIf}
FunctionEnd

Section "${APP}" SecMain
  SectionIn RO
  ${If} ${Silent}
  ${AndIf} $Back != ""
    Sleep 3000 ; NookBooth si sta chiudendo da solo
  ${EndIf}
  !insertmacro CloseApp
  ${If} ${FileExists} "$INSTDIR\${APP}.exe"
    ${ForEach} $1 1 15 + 1 ; Windows può tenere occupato il file ancora per un po'
      ClearErrors
      Delete "$INSTDIR\${APP}.exe"
      ${IfNot} ${Errors}
        ${ExitFor}
      ${EndIf}
      Sleep 1000
    ${Next}
  ${EndIf}
  RMDir /r "$INSTDIR"
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\Disinstalla.exe"
  CreateShortcut "$SMPROGRAMS\${APP}.lnk" "$INSTDIR\${APP}.exe"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "NookLabs"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${APP}.exe"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Disinstalla.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
  ${IfNot} ${Silent}
    Delete "$SMSTARTUP\${APP}.lnk" ; si rimette solo se è scelto qui sotto
  ${EndIf}
SectionEnd
Section "Icona sul desktop"
  CreateShortcut "$DESKTOP\${APP}.lnk" "$INSTDIR\${APP}.exe"
SectionEnd
Section /o "Apri ${APP} quando si accende il PC"
  CreateShortcut "$SMSTARTUP\${APP}.lnk" "$INSTDIR\${APP}.exe"
SectionEnd

Section "Uninstall"
  ${IfNot} ${FileExists} "$INSTDIR\${APP}.exe"
    Abort "${APP} non si trova in questa cartella."
  ${EndIf}
  !insertmacro CloseApp
  Delete "$DESKTOP\${APP}.lnk"
  Delete "$SMPROGRAMS\${APP}.lnk"
  Delete "$SMSTARTUP\${APP}.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
SectionEnd
